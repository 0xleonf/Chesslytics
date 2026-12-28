# Tasks

## 1. Engine Runtime

- [x] 1.1 Select and document a browser-compatible Stockfish WASM distribution, confirm its redistribution license requirements, and verify its assets load in Nuxt development and production builds.
- [x] 1.2 Implement a worker-backed engine service with UCI request parsing, position analysis, cancellation, disposal, and typed errors; verify with protocol/service tests using a controllable worker fixture.
- [x] 1.3 Add `analyzePosition` and sequential `analyzeGame` APIs with depth default 18 and per-position progress; verify result ordering, invalid FEN handling, cancellation, and worker cleanup in tests.

## 2. Evaluation Model and Store

- [x] 2.1 Define typed per-move evaluation fields, score perspective/units, mate representation, critical category, and analysis lifecycle state; verify core typecheck and model tests.
- [x] 2.2 Implement mover-relative evaluation swing and exact blunder/mistake/inaccuracy boundaries, including mate-score behavior; verify threshold tests at 0.5, 1.0, 2.0 and adjacent values.
- [x] 2.3 Add store action to run analysis sequentially, publish progress/results, handle recoverable failure, and reject stale runs after game changes; verify store tests for success, failure, cancellation, and stale result suppression.

## 3. Review UI

- [x] 3.1 Add Analyze control and visible progress/completion/error states; verify manually that analysis can be started and failure leaves game navigation usable.
- [x] 3.2 Add vertical `EvalBar` synchronized to selected ply and clamped to -5..+5 pawns; verify empty, negative, zero, positive, and out-of-range display states.
- [x] 3.3 Add `??`, `?`, and `?!` markers to matching move-list rows; verify each category and unmarked moves render correctly.

## 4. Integration and Performance Verification

- [x] 4.1 Run core tests, web typecheck, and production build; verify browser-only engine assets are not executed during server rendering.
- [ ] 4.2 Benchmark full sequential analysis of a 30-move PGN on the documented supported-device profile and record completion below 10 seconds, or report measured failure against target.
- [ ] 4.3 Measure engine worker/heap usage across completion, cancellation, and repeated analyses; verify worker termination and no accumulating retained resources.
