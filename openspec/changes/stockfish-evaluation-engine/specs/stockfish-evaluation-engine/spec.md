# Spec Delta

## Purpose

Evaluate analyzed chess positions on the player's device to identify decisive errors and provide move-synchronized engine guidance without using server engine resources.

## ADDED Requirements

### Requirement: Run Stockfish in the browser

The application MUST run Stockfish analysis client-side using WebAssembly and MUST NOT require server-side engine computation for game evaluation.

#### Scenario: Start engine analysis
- **WHEN** a user starts analysis in a supported browser
- **THEN** the Stockfish WebAssembly engine runs on the client and server resources are not used to calculate evaluations

#### Scenario: Engine cannot initialize
- **WHEN** browser capabilities or engine assets prevent Stockfish initialization
- **THEN** analysis reports a recoverable error and does not present incomplete results as complete

### Requirement: Analyze game positions in order

The system MUST evaluate every position in the imported game's move sequence sequentially and associate each evaluation with its corresponding move and position.

#### Scenario: Analyze a loaded game
- **WHEN** analysis starts for a game with moves
- **THEN** positions are evaluated in game order and each result remains associated with its ply

#### Scenario: Analyze game with no moves
- **WHEN** analysis starts for a valid game containing no moves
- **THEN** the operation completes without move evaluations and reports completion

### Requirement: Report analysis progress

The system MUST expose analysis progress while sequential evaluation is running and indicate completion or failure when the operation ends.

#### Scenario: Analysis is running
- **WHEN** at least one position remains to be evaluated
- **THEN** the UI can show current progress relative to total positions

#### Scenario: Analysis completes
- **WHEN** all positions have been evaluated
- **THEN** progress indicates completion and results are available for review

### Requirement: Store per-move evaluations

The system MUST retain an evaluation score for each analyzed move in the game analysis state. Evaluation values MUST use a documented perspective and unit consistently across the game.

#### Scenario: Evaluation is stored
- **WHEN** Stockfish returns an evaluation for a position
- **THEN** the score is stored with that move and can be read during navigation

### Requirement: Classify critical evaluation drops

The system MUST classify a move by the magnitude of its evaluation drop: blunder (`??`) above 2.0 pawns, mistake (`?`) from 1.0 through 2.0 pawns, and inaccuracy (`?!`) from 0.5 through less than 1.0 pawns. Smaller drops MUST NOT be marked critical.

#### Scenario: Blunder threshold
- **WHEN** a move's evaluation drop is greater than 2.0 pawns
- **THEN** the move is classified as a blunder and marked `??`

#### Scenario: Mistake threshold
- **WHEN** a move's evaluation drop is at least 1.0 and at most 2.0 pawns
- **THEN** the move is classified as a mistake and marked `?`

#### Scenario: Inaccuracy threshold
- **WHEN** a move's evaluation drop is at least 0.5 and less than 1.0 pawns
- **THEN** the move is classified as an inaccuracy and marked `?!`

#### Scenario: Evaluation drop below threshold
- **WHEN** a move's evaluation drop is less than 0.5 pawns
- **THEN** the move is not classified as critical

### Requirement: Meet analysis performance target

The system MUST complete evaluation of a 30-move game in under 10 seconds on the defined supported-device test profile.

#### Scenario: Analyze a 30-move game
- **WHEN** a 30-move game is evaluated on the supported-device test profile
- **THEN** analysis completes in less than 10 seconds

### Requirement: Release engine resources

The system MUST release worker and engine resources when analysis is finished, cancelled, or the review session is disposed.

#### Scenario: End analysis session
- **WHEN** analysis finishes, is cancelled, or its owning review session is disposed
- **THEN** engine resources are released and repeated sessions do not accumulate retained engine memory
