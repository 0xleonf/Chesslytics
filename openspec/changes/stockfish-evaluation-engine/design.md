# Design

## Context

The analysis store currently owns parsed PGN moves and selected ply, but has no engine lifecycle, evaluation fields, or progress state. The review UI already reads move selection reactively. See `proposal.md` and the delta specs for motivation and required behavior.

## Goals / Non-Goals

**Goals:**
- Keep engine execution in a browser worker so search does not block UI interactions.
- Make engine scores, critical classifications, and progress observable through analysis state.
- Ensure analysis can be cancelled or disposed without retaining worker resources.
- Allow the evaluation display and move annotations to derive directly from selected position and stored results.

**Non-Goals:**
- Server-hosted Stockfish analysis.
- LLM explanations of critical moments.
- Live-game analysis or user-vs-engine play.

## Decisions

### Run a worker-backed Stockfish WASM engine

Load the Stockfish browser distribution as a worker from a locally bundled/static asset rather than executing search on the UI thread. Keep browser-specific worker setup behind the chess-core engine boundary; expose typed analyze/cancel/dispose operations. Confirm the selected Stockfish distribution's license and asset requirements before adoption.

Alternative considered: remote engine service. Rejected because it consumes server resources and conflicts with the client-side requirement. Main-thread WASM was rejected because search could block navigation and rendering.

### Normalize engine scores before classifying

Represent each result in pawns from a fixed player perspective and normalize score perspective to the player who made the move before comparing positions. Store the score with its ply. Classify the mover's loss using the absolute worsening from the pre-move position to the resulting position, applying the exact threshold boundaries in the spec. Treat mate scores explicitly rather than coercing them into unbounded numeric pawn values.

Alternative considered: compare raw consecutive engine centipawn scores. Rejected because side-to-move perspective alternates and would label ordinary turn changes as evaluation swings.

### Analyze every resulting position sequentially

For each move, evaluate the position immediately before and after the move using a consistent depth and engine configuration, then associate the mover-relative evaluation change and resulting-position score with that move. Report completed count and total count after each result. This may require two searches per move; measure against the 30-move performance target and tune within the defined target without skipping positions.

Alternative considered: evaluate only post-move positions. Rejected because move-loss classification needs a comparable pre-move baseline.

### Keep transient analysis lifecycle in Pinia, engine execution in service

Pinia stores serializable progress and results, not the worker instance. A client-only engine service owns worker creation, UCI protocol parsing, pending requests, cancellation, and termination. Starting a new game or disposing the review must cancel active work and release the worker. Prevent stale results from a previous game from mutating current state, e.g. by associating work with a run ID.

Alternative considered: store worker objects in Pinia. Rejected because they are non-serializable, difficult to dispose reliably, and unsuitable for state hydration.

### Drive UI from stored evaluation state

Expose evaluation and classification per move. `EvalBar` reads the evaluation corresponding to selected ply, clamps its visual scale to -5..+5 pawns, and indicates unavailable scores. The move list renders classification markers and analysis controls expose progress/failure state.

## Risks / Trade-offs

- [WASM size and mobile memory pressure] → lazy-load the engine only when analysis starts, terminate it after completion/cancellation, and verify repeated runs do not retain workers.
- [Performance target varies by device and Stockfish build] → define and record the supported-device test profile; benchmark full 30-move analysis with the chosen depth before claiming target compliance.
- [Engine packaging and worker URL differ across bundlers] → verify Nuxt production and development asset paths on browser builds, not only Node tests.
- [Mate scores do not fit ordinary pawn thresholds] → preserve mate scores as a distinct result and define their criticality behavior in implementation tests.
- [GPL-licensed Stockfish distributions have redistribution obligations] → review and document license/source obligations for the exact chosen build before shipping.

## Migration Plan

No persisted-data migration is required. Add optional analysis fields so already-loaded PGNs remain reviewable before analysis. Deploy with analysis opt-in; if the engine asset fails to load, keep game navigation usable and show a recoverable analysis error. Rollback by disabling the Analyze UI and removing the engine asset while retaining PGN review.
