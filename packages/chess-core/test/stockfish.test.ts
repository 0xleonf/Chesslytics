import assert from 'node:assert/strict'
import { classifyMove, scoreFromWhitePerspective, StockfishClient } from '../src/engine/stockfish.js'

class FakeWorker {
  onmessage: ((event: MessageEvent<string>) => void) | null = null
  onerror: (() => void) | null = null
  messages: string[] = []
  terminated = false

  postMessage(message: string) {
    this.messages.push(message)
    if (message === 'uci') queueMicrotask(() => this.emit('uciok'))
    if (message === 'isready') queueMicrotask(() => this.emit('readyok'))
    if (message.startsWith('go depth')) {
      queueMicrotask(() => {
        this.emit('info depth 1 score cp 125')
        this.emit('bestmove e2e4')
      })
    }
  }

  emit(data: string) {
    this.onmessage?.({ data } as MessageEvent<string>)
  }

  terminate() { this.terminated = true }
}

const worker = new FakeWorker()
const client = new StockfishClient({ workerFactory: () => worker as unknown as Worker })
const initialFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
await assert.rejects(client.analyzePosition('bad-fen'), /Invalid FEN/)
const single = await client.analyzePosition(initialFen, 4)
assert.deepEqual(single, { score: { cp: 125, mate: null }, bestMove: 'e2e4' })
assert.ok(worker.messages.includes('go depth 4'))

const progress: number[] = []
const game = await client.analyzeGame([
  { ply: 1, fen: initialFen },
  { ply: 2, fen: initialFen },
], 3, ({ completed }) => progress.push(completed))
assert.deepEqual(game.map(({ ply }) => ply), [1, 2])
assert.deepEqual(progress, [1, 2])
client.dispose()
assert.equal(worker.terminated, true)

const cancelWorker = new FakeWorker()
cancelWorker.postMessage = function (message: string) {
  this.messages.push(message)
  if (message === 'uci') queueMicrotask(() => this.emit('uciok'))
  if (message === 'isready') queueMicrotask(() => this.emit('readyok'))
}
const cancellable = new StockfishClient({ workerFactory: () => cancelWorker as unknown as Worker })
const pending = cancellable.analyzePosition(initialFen)
await Promise.resolve()
await Promise.resolve()
cancellable.cancel()
await assert.rejects(pending, /cancelled/)
assert.equal(cancelWorker.terminated, true)

const badWorker = new FakeWorker()
badWorker.postMessage = function (message: string) {
  this.messages.push(message)
  if (message === 'uci') queueMicrotask(() => this.emit('uciok'))
  if (message === 'isready') queueMicrotask(() => this.emit('readyok'))
}
const disposedClient = new StockfishClient({ workerFactory: () => badWorker as unknown as Worker })
const disposedPending = disposedClient.analyzePosition(initialFen)
await Promise.resolve()
await Promise.resolve()
disposedClient.dispose()
await assert.rejects(disposedPending, /cancelled/)
assert.equal(badWorker.terminated, true)

const score = (cp: number) => ({ cp, mate: null })
assert.equal(classifyMove(score(200), score(-1), 'w').critical, 'blunder')
assert.equal(classifyMove(score(200), score(0), 'w').critical, 'mistake')
assert.equal(classifyMove(score(200), score(-1), 'w').evalDrop, 2.01)
assert.equal(classifyMove(score(200), score(0), 'w').evalDrop, 2)
assert.equal(classifyMove(score(200), score(100), 'w').evalDrop, 1)
assert.equal(classifyMove(score(200), score(150), 'w').critical, 'inaccuracy')
assert.equal(classifyMove(score(200), score(149), 'w').critical, 'inaccuracy')
assert.equal(classifyMove(score(200), score(151), 'w').critical, null)
assert.equal(classifyMove(score(200), score(150), 'w').evalDrop, 0.5)
assert.equal(classifyMove(score(-100), score(0), 'b').critical, 'mistake')
assert.deepEqual(scoreFromWhitePerspective(score(125), '8/8/8/8/8/8/8/K6k b - - 0 1'), score(-125))
assert.deepEqual(scoreFromWhitePerspective({ cp: null, mate: 0 }, initialFen), { cp: null, mate: -1 })
assert.deepEqual(scoreFromWhitePerspective({ cp: null, mate: 0 }, '8/8/8/8/8/8/8/K6k b - - 0 1'), { cp: null, mate: -1 })
assert.equal(classifyMove({ cp: null, mate: 3 }, { cp: null, mate: -2 }, 'w').critical, 'blunder')
