# Player Game Import Endpoint

## Purpose

Provide a server-side endpoint to retrieve recent games for a username from Lichess and Chess.com.

## Requirements

### Requirement: Validate username path parameter

The GET `/api/games/:username` endpoint MUST accept usernames matching 2–30 ASCII letters, digits, underscores, or hyphens. It MUST return HTTP 400 for missing or malformed usernames without calling either provider.

#### Scenario: Malformed username

- **WHEN** a username does not match the supported format
- **THEN** the endpoint responds with HTTP 400 and status message `Invalid username`

### Requirement: Fetch Lichess games

For a valid username, the endpoint MUST request up to 10 games from Lichess in PGN format.

#### Scenario: Lichess request succeeds

- **WHEN** Lichess returns a successful response
- **THEN** the endpoint includes the PGN text in the `lichess.pgn` response field

### Requirement: Fetch Chess.com games

For a valid username, the endpoint MUST resolve the player's latest archive and return at most its 10 most recent games.

#### Scenario: Chess.com archive has games

- **WHEN** the profile, archive list, and latest archive requests succeed
- **THEN** the endpoint includes up to 10 games in the `chessCom.games` response field

### Requirement: Handle provider failures

The endpoint MUST query both providers independently. If one provider fails, it MUST return an error field for that provider while preserving successful data from the other. If both providers fail, it MUST return HTTP 502.

#### Scenario: One provider fails

- **WHEN** one provider fails and the other succeeds
- **THEN** the response includes the successful provider data and a provider-specific error field

#### Scenario: Both providers fail

- **WHEN** neither provider request completes successfully
- **THEN** the endpoint responds with HTTP 502
