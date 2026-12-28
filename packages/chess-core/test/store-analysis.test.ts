import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { useGameAnalysisStore } from '../src/store.js'

const pgn = '1. e4 e5 *'
setActivePinia(createPinia())
const store = useGameAnalysisStore()
store.loadPgn(pgn)

store.setAnalysisRunnerForTests(async (moves, _depth, progress) => {
  assert.equal(moves.length, 2)
  const result = {
    ply: 1,
    score: { cp: 20, mate: null },
    bestMove: 'e2e4',
    evalBefore: { cp: 30, mate: null },
    evalAfter: { cp: 20, mate: null },
    evalScore: 0.2,
    evalMate: null,
    evalDrop: 0.1,
    critical: null,
  } as const
  progress({ completed: 1, total: 2, ply: 1 }, result)
  progress({ completed: 2, total: 2, ply: 2 }, { ...result, ply: 2 })
  return [result, { ...result, ply: 2 }]
})
await store.runStockfishAnalysis()
assert.equal(store.analysisStatus, 'complete')
assert.equal(store.analysisProgress.completed, 2)
assert.equal(store.game?.moves[0]?.evalScore, 0.2)

let release!: (value: never[]) => void
store.setAnalysisRunnerForTests(() => new Promise((resolve) => { release = resolve }))
const pending = store.runStockfishAnalysis()
store.loadPgn('1. d4 d5 *')
release([] as never[])
await pending
assert.equal(store.analysisStatus, 'idle')
assert.equal(store.game?.moves[0]?.san, 'd4')

store.setAnalysisRunnerForTests(async () => { throw new Error('engine unavailable') })
await store.runStockfishAnalysis()
assert.equal(store.analysisStatus, 'error')
assert.equal(store.analysisError, 'engine unavailable')

store.setAnalysisRunnerForTests((_moves, _depth, _progress, options) => new Promise((_resolve, reject) => {
  options.signal?.addEventListener('abort', () => reject(new Error('cancelled')), { once: true })
}))
const running = store.runStockfishAnalysis()
await Promise.resolve()
store.cancelStockfishAnalysis()
await running
assert.equal(store.analysisStatus, 'idle')
