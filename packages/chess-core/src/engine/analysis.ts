import { analyzeGameMoves, type AnalysisProgress, type AnalyzedMove, type StockfishOptions } from './stockfish.js'

export interface AnalysisRunner {
  (moves: Parameters<typeof analyzeGameMoves>[0], depth: number, onProgress: (progress: AnalysisProgress, move: AnalyzedMove) => void, options: StockfishOptions): Promise<AnalyzedMove[]>
}

export const runGameAnalysis: AnalysisRunner = (moves, depth, onProgress, options) =>
  analyzeGameMoves(moves, depth, onProgress, options)
