import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { createGameAnalysisState, fenAtPly, type GameAnalysisState } from './pgn.js'
import { runGameAnalysis, type AnalysisRunner } from './engine/analysis.js'
import type { AnalysisProgress, AnalyzedMove, StockfishClient } from './engine/stockfish.js'

export type AnalysisStatus = 'idle' | 'running' | 'complete' | 'error'

export const useGameAnalysisStore = defineStore('game-analysis', () => {
  const game = ref<GameAnalysisState | null>(null)
  const currentPly = ref(0)
  const analysisStatus = ref<AnalysisStatus>('idle')
  const analysisProgress = ref<AnalysisProgress>({ completed: 0, total: 0, ply: 0 })
  const analysisError = ref<string | null>(null)
  let analysisRun = 0
  let analysisController: AbortController | null = null
  let engineClient: StockfishClient | null = null
  let analysisRunner: AnalysisRunner = runGameAnalysis

  const currentFen = computed(() => game.value ? fenAtPly(game.value, currentPly.value) : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
  const currentMove = computed(() => game.value?.moves[currentPly.value - 1] ?? null)
  const currentEvaluation = computed(() => currentPly.value === 0 ? null : game.value?.moves[currentPly.value - 1]?.evalScore ?? null)

  function loadPgn(pgn: string) {
    analysisRun += 1
    analysisController?.abort()
    engineClient?.cancel()
    engineClient = null
    analysisController = null
    game.value = createGameAnalysisState(pgn)
    currentPly.value = 0
    analysisStatus.value = 'idle'
    analysisProgress.value = { completed: 0, total: game.value.moves.length, ply: 0 }
    analysisError.value = null
  }

  function goToPly(ply: number) {
    currentPly.value = Math.max(0, Math.min(game.value?.moves.length ?? 0, Math.trunc(ply)))
  }

  function start() { goToPly(0) }
  function back() { goToPly(currentPly.value - 1) }
  function forward() { goToPly(currentPly.value + 1) }
  function end() { goToPly(game.value?.moves.length ?? 0) }

  async function runStockfishAnalysis() {
    if (!game.value || analysisStatus.value === 'running') return
    const run = ++analysisRun
    const target = game.value
    analysisController = new AbortController()
    analysisStatus.value = 'running'
    analysisError.value = null
    analysisProgress.value = { completed: 0, total: target.moves.length, ply: 0 }
    try {
      const results = await analysisRunner(target.moves, 18, (progress, result) => {
        if (run !== analysisRun || game.value !== target) return
        applyResult(result)
        analysisProgress.value = progress
      }, { signal: analysisController.signal, onClient: client => { engineClient = client } })
      if (run === analysisRun && game.value === target) {
        for (const result of results) applyResult(result)
        analysisStatus.value = 'complete'
      }
    } catch (error) {
      if (run === analysisRun && game.value === target) {
        analysisStatus.value = 'error'
        analysisError.value = error instanceof Error ? error.message : 'Stockfish analysis failed'
      }
    } finally {
      if (run === analysisRun) {
        analysisController = null
        engineClient = null
      }
    }
  }

  function cancelStockfishAnalysis() {
    analysisRun += 1
    analysisController?.abort()
    engineClient?.cancel()
    engineClient = null
    analysisController = null
    if (analysisStatus.value === 'running') analysisStatus.value = 'idle'
  }

  function applyResult(result: AnalyzedMove) {
    const move = game.value?.moves[result.ply - 1]
    if (move) {
      move.evalScore = result.evalScore
      move.evalMate = result.evalMate
      move.critical = result.critical
    }
  }

  function setAnalysisRunnerForTests(runner: AnalysisRunner) {
    analysisRunner = runner
  }

  return { game, currentPly, currentFen, currentMove, currentEvaluation, analysisStatus, analysisProgress, analysisError, loadPgn, goToPly, start, back, forward, end, runStockfishAnalysis, cancelStockfishAnalysis, setAnalysisRunnerForTests }
})
