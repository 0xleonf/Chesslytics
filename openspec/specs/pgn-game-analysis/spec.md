# PGN Game Analysis

## Purpose

Parse imported PGN and expose each move as a sequential, navigable game position.

## Requirements

### Requirement: Validate PGN input

The chess core MUST provide a function that accepts a PGN string and reports whether it can be loaded as a game. Empty or malformed PGN MUST be rejected.

#### Scenario: Valid PGN

- **WHEN** a valid PGN string is validated
- **THEN** validation returns `true`

#### Scenario: Empty or malformed PGN

- **WHEN** an empty or malformed PGN string is validated
- **THEN** validation returns `false`

### Requirement: Parse game metadata

The chess core MUST extract White, Black, Result, and Date headers from PGN. Missing headers MUST be represented as `null`.

#### Scenario: PGN has standard headers

- **WHEN** a PGN with White, Black, Result, and Date headers is parsed
- **THEN** parsed metadata contains those values

#### Scenario: PGN omits a header

- **WHEN** a valid PGN has no value for one of the supported headers
- **THEN** that metadata field is `null`

### Requirement: Expose ordered move transitions

The chess core MUST parse game moves in order and expose each move's ply, color, SAN, UCI, origin, destination, optional promotion, FEN before, and FEN after.

#### Scenario: Parse a game with multiple moves

- **WHEN** a valid PGN is parsed
- **THEN** its moves are returned in chronological order with position data for each transition

### Requirement: Navigate analyzed positions

The game analysis state MUST hold the loaded PGN and parsed game, track current ply, expose the corresponding FEN, and support moving to a bounded ply, start, previous, next, and end positions.

#### Scenario: Load a game

- **WHEN** PGN is loaded into the analysis store
- **THEN** current ply resets to zero and current FEN is the standard initial position

#### Scenario: Navigate through moves

- **WHEN** current ply changes
- **THEN** current FEN matches the position after that ply

#### Scenario: Navigate beyond game bounds

- **WHEN** a requested ply is less than zero or greater than the number of moves
- **THEN** current ply is clamped to the valid range
