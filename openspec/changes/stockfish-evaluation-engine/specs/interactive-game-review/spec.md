# Spec Delta

## ADDED Requirements

### Requirement: Start engine analysis and show progress

The review UI MUST let the user start analysis for the loaded game and MUST show its running progress, completion, or recoverable failure state.

#### Scenario: Start analysis
- **WHEN** the user activates Analyze for a loaded game
- **THEN** engine analysis begins and progress is visible

#### Scenario: Analysis fails
- **WHEN** engine analysis cannot complete
- **THEN** the review UI displays a recoverable failure state and preserves any completed results

### Requirement: Display evaluation synchronized with navigation

The review UI MUST display the current position's engine evaluation in a vertical evaluation bar with a visible range from -5 to +5 pawns, and MUST update it as the selected ply changes.

#### Scenario: Navigate to an evaluated position
- **WHEN** the selected ply changes to a position with an evaluation
- **THEN** the evaluation bar displays that position's score

#### Scenario: Position has no evaluation
- **WHEN** the selected position has not been evaluated
- **THEN** the evaluation bar indicates that no score is available

### Requirement: Mark critical moves in the move list

The review UI MUST display the corresponding `??`, `?`, or `?!` marker beside moves classified as blunders, mistakes, or inaccuracies.

#### Scenario: Review a critical move
- **WHEN** an analyzed move has a critical classification
- **THEN** its move-list entry displays the classification marker

#### Scenario: Review a non-critical move
- **WHEN** an analyzed move has no critical classification
- **THEN** its move-list entry does not display a critical marker
