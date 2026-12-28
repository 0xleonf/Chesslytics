# Proposal

## Why

Game review currently has no engine analysis, so it cannot distinguish critical mistakes from ordinary moves or provide position evaluations. Client-side Stockfish analysis will give players useful move-by-move feedback without consuming server engine resources.

## What Changes

- Add browser-side Stockfish evaluation for positions in an imported game.
- Analyze game positions sequentially and associate evaluation and critical-move classification with each move.
- Surface analysis progress and critical-move annotations in game review.
- Add an evaluation bar synchronized with move navigation.

## Capabilities

### New Capabilities
- `stockfish-evaluation-engine`: Evaluate game positions, classify evaluation swings, and expose analysis progress and results to review UI.

### Modified Capabilities
- `interactive-game-review`: Add analysis initiation, progress, per-move critical annotations, and a navigation-synchronized evaluation bar.

## Impact

- `packages/chess-core`: browser-compatible Stockfish integration, game evaluation data, and analysis state.
- `apps/web`: analyze action, progress display, move annotations, and evaluation bar.
- Dependency and static asset handling for Stockfish WebAssembly and its worker/runtime.
- Performance and memory behavior on supported client devices.
