import { Chess } from 'chess.js'

export interface EngineScore {
  /** Centipawns from the side-to-move perspective. */
  cp: number | null
  /** Mate distance from the side-to-move perspective. */
  mate: number | null
}

export interface PositionAnalysis {
  score: EngineScore
  bestMove: string | null
}

export interface AnalysisProgress {
  completed: number
  total: number
  ply: number
}

export interface GamePosition {
  ply: number
  fen: string
}

export interface GamePositionAnalysis extends PositionAnalysis {
  ply: number
}

export interface AnalyzedMove extends GamePositionAnalysis {
  evalBefore: EngineScore
  evalAfter: EngineScore
  evalScore: number | null
  evalMate: number | null
  evalDrop: number | null
  critical: 'blunder' | 'mistake' | 'inaccuracy' | null
}

export interface StockfishOptions {
  workerUrl?: string
  workerFactory?: (url: string) => Worker
  signal?: AbortSignal
  onClient?: (client: StockfishClient) => void
}

export class StockfishError extends Error {
  override name = 'StockfishError'
}

export class StockfishClient {
  private worker: Worker | null = null
  private ready: Promise<void> | null = null
  private pending: {
    resolve: (result: PositionAnalysis) => void
    reject: (error: Error) => void
    score: EngineScore | null
    bestMove: string | null
  } | null = null
  private readonly workerUrl: string
  private readonly workerFactory: (url: string) => Worker
  private readonly hasCustomWorkerFactory: boolean
  private generation = 0

  constructor(options: StockfishOptions = {}) {
    this.workerUrl = options.workerUrl ?? '/stockfish/stockfish.js'
    this.workerFactory = options.workerFactory ?? ((url) => new Worker(url))
    this.hasCustomWorkerFactory = options.workerFactory !== undefined
  }

  private initialize(): Promise<void> {
    if (this.ready) return this.ready
    if (!this.hasCustomWorkerFactory && typeof Worker === 'undefined') return Promise.reject(new StockfishError('Web Workers are unavailable'))

    this.ready = new Promise<void>((resolve, reject) => {
      try {
        const worker = this.workerFactory(this.workerUrl)
        this.worker = worker
        let uciReady = false
        worker.onmessage = (event: MessageEvent<string>) => {
          const line = String(event.data).trim()
      if (line === 'uciok') {
            uciReady = true
            worker.postMessage('isready')
      } else if (line === 'readyok' && uciReady) {
        resolve()
          } else {
            this.handleLine(line)
          }
        }
        worker.onerror = () => {
          const error = new StockfishError('Stockfish worker failed')
          this.pending?.reject(error)
          this.pending = null
          reject(error)
        }
        worker.postMessage('uci')
      } catch (error) {
        reject(new StockfishError(error instanceof Error ? error.message : 'Could not create Stockfish worker'))
      }
    }).catch((error: unknown) => {
      this.ready = null
      this.dispose()
      throw error
    })
    return this.ready
  }

  private handleLine(line: string): void {
    if (!this.pending) return
    const score = line.match(/\bscore (cp|mate) (-?\d+)\b/)
    if (score) {
      const value = Number(score[2])
      this.pending.score = score[1] === 'cp' ? { cp: value, mate: null } : { cp: null, mate: value }
    }
    if (line.startsWith('bestmove ')) {
      const request = this.pending
      this.pending = null
      if (request.score) request.resolve({ score: request.score, bestMove: line.split(/\s+/)[1] ?? null })
      else request.reject(new StockfishError('Stockfish returned no evaluation score'))
    }
  }

  async analyzePosition(fen: string, depth = 18): Promise<PositionAnalysis> {
    if (!fen.trim()) throw new StockfishError('FEN must not be empty')
    try {
      new Chess(fen)
    } catch {
      throw new StockfishError('Invalid FEN')
    }
    if (!Number.isInteger(depth) || depth < 1 || depth > 30) throw new StockfishError('Depth must be an integer from 1 to 30')
    const generation = this.generation
    await this.initialize()
    if (generation !== this.generation) throw new StockfishError('Analysis cancelled')
    if (this.pending) throw new StockfishError('Stockfish is already analyzing a position')
    if (!this.worker) throw new StockfishError('Stockfish worker is unavailable')

    return new Promise<PositionAnalysis>((resolve, reject) => {
      this.pending = { resolve, reject, score: null, bestMove: null }
      try {
        this.worker!.postMessage(`position fen ${fen}`)
        this.worker!.postMessage(`go depth ${depth}`)
      } catch (error) {
        this.pending = null
        reject(new StockfishError(error instanceof Error ? error.message : 'Could not start Stockfish search'))
      }
    })
  }

  async analyzeGame(
    positions: readonly GamePosition[],
    depth = 18,
    onProgress?: (progress: AnalysisProgress, result: GamePositionAnalysis) => void,
  ): Promise<GamePositionAnalysis[]> {
    const results: GamePositionAnalysis[] = []
    for (const position of positions) {
      const result = await this.analyzePosition(position.fen, depth)
      const item = { ply: position.ply, ...result }
      results.push(item)
      onProgress?.({ completed: results.length, total: positions.length, ply: position.ply }, item)
    }
    return results
  }

  cancel(): void {
    this.generation += 1
    if (this.pending) {
      this.pending.reject(new StockfishError('Analysis cancelled'))
      this.pending = null
    }
    this.dispose()
  }

  dispose(): void {
    this.generation += 1
    this.pending?.reject(new StockfishError('Stockfish client disposed'))
    this.pending = null
    this.worker?.terminate()
    this.worker = null
    this.ready = null
  }
}

export function analyzePosition(fen: string, depth = 18, options?: StockfishOptions): Promise<PositionAnalysis> {
  const client = new StockfishClient(options)
  return client.analyzePosition(fen, depth).finally(() => client.dispose())
}

export async function analyzeGame(
  positions: readonly GamePosition[],
  depth = 18,
  onProgress?: (progress: AnalysisProgress, result: GamePositionAnalysis) => void,
  options?: StockfishOptions,
): Promise<GamePositionAnalysis[]> {
  const client = new StockfishClient(options)
  try {
    return await client.analyzeGame(positions, depth, onProgress)
  } finally {
    client.dispose()
  }
}

/** Converts side-to-move UCI score into white-perspective pawns (mate stays distinct). */
export function scoreFromWhitePerspective(score: EngineScore, fen: string): EngineScore {
  const blackToMove = fen.split(' ')[1] === 'b'
  const mate = score.mate === 0 ? (blackToMove ? 1 : -1) : score.mate
  return {
    cp: score.cp === null ? null : (blackToMove ? -score.cp : score.cp),
    mate: mate === null ? null : (blackToMove ? -mate : mate),
  }
}

export function classifyMove(evalBefore: EngineScore, evalAfter: EngineScore, mover: 'w' | 'b') {
  const asPawns = (score: EngineScore): number | null => {
    if (score.cp !== null) return score.cp / 100
    if (score.mate === null) return null
    return score.mate > 0 ? 10000 - score.mate : -10000 - score.mate
  }
  const before = asPawns(evalBefore)
  const after = asPawns(evalAfter)
  if (before === null || after === null) return { evalDrop: null, critical: null }
  const drop = mover === 'w' ? before - after : after - before
  const evalDrop = Math.max(0, drop)
  const critical = evalDrop > 2 ? 'blunder'
    : evalDrop >= 1 ? 'mistake'
      : evalDrop >= 0.5 ? 'inaccuracy'
        : null
  return { evalDrop, critical } as const
}

export async function analyzeGameMoves(
  moves: readonly { ply: number; color: 'w' | 'b'; fenBefore: string; fenAfter: string }[],
  depth = 18,
  onProgress?: (progress: AnalysisProgress, move: AnalyzedMove) => void,
  options?: StockfishOptions,
): Promise<AnalyzedMove[]> {
  const client = new StockfishClient(options)
  const results: AnalyzedMove[] = []
  options?.onClient?.(client)
  const cancelOnAbort = () => client.cancel()
  options?.signal?.addEventListener('abort', cancelOnAbort, { once: true })
  const analyze = (fen: string) => {
    const promise = client.analyzePosition(fen, depth)
    if (!options?.signal) return promise
    return new Promise<PositionAnalysis>((resolve, reject) => {
      const signal = options.signal!
      const rejectOnAbort = () => reject(new StockfishError('Analysis cancelled'))
      if (signal.aborted) {
        rejectOnAbort()
        return
      }
      signal.addEventListener('abort', rejectOnAbort, { once: true })
      promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', rejectOnAbort))
    })
  }
  try {
    if (options?.signal?.aborted) throw new StockfishError('Analysis cancelled')
    for (const move of moves) {
      if (options?.signal?.aborted) throw new StockfishError('Analysis cancelled')
      const beforeRaw = await analyze(move.fenBefore)
      if (options?.signal?.aborted) throw new StockfishError('Analysis cancelled')
      const afterRaw = await analyze(move.fenAfter)
      const evalBefore = scoreFromWhitePerspective(beforeRaw.score, move.fenBefore)
      const evalAfter = scoreFromWhitePerspective(afterRaw.score, move.fenAfter)
      const classification = classifyMove(evalBefore, evalAfter, move.color)
      const item: AnalyzedMove = {
        ply: move.ply,
        score: afterRaw.score,
        bestMove: beforeRaw.bestMove,
        evalBefore,
        evalAfter,
        evalScore: evalAfter.cp === null ? null : evalAfter.cp / 100,
        evalMate: evalAfter.mate,
        ...classification,
      }
      results.push(item)
      onProgress?.({ completed: results.length, total: moves.length, ply: move.ply }, item)
    }
    return results
  } catch (error) {
    client.cancel()
    throw error
  } finally {
    options?.signal?.removeEventListener('abort', cancelOnAbort)
    client.dispose()
  }
}

