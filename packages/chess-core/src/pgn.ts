import { Chess, type Move } from 'chess.js'

export interface PgnMetadata {
  white: string | null
  black: string | null
  result: string | null
  date: string | null
}

export interface PgnMove {
  ply: number
  color: 'w' | 'b'
  san: string
  uci: string
  from: string
  to: string
  promotion: string | null
  fenBefore: string
  fenAfter: string
  evalScore?: number | null
  evalMate?: number | null
  critical?: 'blunder' | 'mistake' | 'inaccuracy' | null
}

export interface ParsedPgn {
  metadata: PgnMetadata
  moves: PgnMove[]
}

export interface GameAnalysisState {
  pgn: string
  metadata: PgnMetadata
  moves: PgnMove[]
  currentPly: number
}

export function validatePgn(pgn: string): boolean {
  if (typeof pgn !== 'string' || pgn.trim() === '') return false

  try {
    new Chess().loadPgn(pgn)
    return true
  } catch {
    return false
  }
}

export function parsePgn(pgn: string): ParsedPgn {
  if (!validatePgn(pgn)) throw new Error('Invalid PGN')

  const chess = new Chess()
  chess.loadPgn(pgn)

  const history = chess.history({ verbose: true })
  const moves = history.map((move: Move, index): PgnMove => ({
    ply: index + 1,
    color: move.color,
    san: move.san,
    uci: `${move.from}${move.to}${move.promotion ?? ''}`,
    from: move.from,
    to: move.to,
    promotion: move.promotion ?? null,
    fenBefore: move.before,
    fenAfter: move.after,
  }))
  const headers = chess.header()

  return {
    metadata: {
      white: headers.White ?? null,
      black: headers.Black ?? null,
      result: headers.Result ?? null,
      date: headers.Date ?? null,
    },
    moves,
  }
}

export function createGameAnalysisState(pgn: string): GameAnalysisState {
  return { pgn, ...parsePgn(pgn), currentPly: 0 }
}

export function fenAtPly(state: GameAnalysisState, ply: number): string {
  const boundedPly = Math.max(0, Math.min(state.moves.length, Math.trunc(ply)))
  return boundedPly === 0 ? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' : state.moves[boundedPly - 1]!.fenAfter
}
