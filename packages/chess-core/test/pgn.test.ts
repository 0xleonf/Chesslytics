import assert from 'node:assert/strict'
import { createGameAnalysisState, fenAtPly, parsePgn, validatePgn } from '../src/index.js'

const pgn = `[Event "Test"]
[Site "?"]
[Date "2025.01.02"]
[White "Alice"]
[Black "Bob"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 1-0`

assert.equal(validatePgn(pgn), true)
assert.equal(validatePgn('not a valid game'), false)
assert.deepEqual(parsePgn(pgn).metadata, {
  white: 'Alice',
  black: 'Bob',
  result: '1-0',
  date: '2025.01.02',
})
assert.deepEqual(parsePgn(pgn).moves.map(({ san }) => san), ['e4', 'e5', 'Nf3', 'Nc6'])
assert.equal(parsePgn(pgn).moves[0]?.fenAfter, 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')
const state = createGameAnalysisState(pgn)
assert.equal(fenAtPly(state, 0), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
assert.equal(fenAtPly(state, 2), state.moves[1]?.fenAfter)
