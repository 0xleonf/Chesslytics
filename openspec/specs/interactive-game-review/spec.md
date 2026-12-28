# Interactive Game Review

## Purpose

Display analyzed game positions in an interactive chessboard and let players navigate the move sequence.

## Requirements

### Requirement: Render state on chessboard

The web application MUST render the analysis store's current FEN through `vue3-chessboard`. The board MUST be view-only during review and highlight the origin and destination of the current last move.

#### Scenario: Position changes

- **WHEN** current ply changes in the analysis store
- **THEN** the board displays the corresponding position

#### Scenario: Initial position or no current move

- **WHEN** current ply is zero or no game is loaded
- **THEN** the board displays the initial position without last-move highlights

### Requirement: Navigate game moves

The review UI MUST provide controls for start, previous move, next move, and end. It MUST also support Arrow Left and Arrow Right keyboard navigation and selection from a clickable move list.

#### Scenario: Use navigation controls

- **WHEN** a navigation control is activated
- **THEN** the analysis store moves to the corresponding ply and the board updates

#### Scenario: Use keyboard navigation

- **WHEN** Arrow Left or Arrow Right is pressed outside a text input or textarea
- **THEN** the analysis store moves backward or forward by one ply

#### Scenario: Select a move

- **WHEN** a move in the move list is selected
- **THEN** the analysis store selects that move's ply and the board updates

### Requirement: Load a reviewable sample game

The web home page MUST load a valid sample PGN into the analysis store on mount so move navigation can be manually exercised.

#### Scenario: Open the home page

- **WHEN** the home page mounts
- **THEN** the sample game appears on the board and in the move list
