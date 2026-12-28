# Chesslytics

Chesslytics is a web-first chess performance analytics platform with AI coaching. Import games, review moves on an interactive board, and analyze positions with Stockfish running locally in the browser.

## Features

- PGN parsing with player, result, and date metadata.
- Interactive move-by-move board review with keyboard and move-list navigation.
- Client-side Stockfish 19 WebAssembly analysis with progress reporting.
- Evaluation bar and blunder (`??`), mistake (`?`), and inaccuracy (`?!`) markers.
- Nitro endpoint to fetch recent games from Lichess and Chess.com.

## Tech stack

- Nuxt 3, Vue 3, TypeScript, Pinia, and Tailwind CSS.
- pnpm workspaces and Turborepo monorepo.
- `chess.js` and `vue3-chessboard`.
- Stockfish 19 `lite-single` WebAssembly build.

## Requirements

- Node.js 20 or later.
- Corepack-enabled pnpm 12.31.0. Project package manager version is pinned in `package.json`.

## Setup

```sh
corepack pnpm install
corepack pnpm dev
```

Open `http://localhost:3001`. The dev server binds to `0.0.0.0:3001`, suitable for Termux and access from other devices on the same network.

## Verify

```sh
corepack pnpm --filter @chess-coach/chess-core test
corepack pnpm --filter @chess-coach/chess-core typecheck
corepack pnpm --filter @chess-coach/web typecheck
corepack pnpm --filter @chess-coach/web build
```

The home page loads a sample PGN. Click **Analyze game**, then navigate moves to see each position's evaluation and critical-move marker.

## Games API

`GET /api/games/:username` queries Lichess and Chess.com. Username format must be 2–30 letters, numbers, underscores, or hyphens. Example:

```sh
curl -i http://localhost:3001/api/games/a
```

Malformed usernames return `400 Bad Request`. Valid usernames call both providers and may take longer depending on upstream responses.

## Monorepo layout

```text
apps/web/                 Nuxt application and Nitro API routes
packages/chess-core/      PGN parsing, game state, and Stockfish integration
openspec/specs/           Current behavior specifications
openspec/changes/         Planned and in-progress changes
```

Chess rules and state transitions belong in `@chess-coach/chess-core`; UI components belong in the web app or shared UI package.

## Stockfish license

Bundled Stockfish engine files are distributed under GNU GPL-3.0. See `apps/web/public/stockfish/Copying.txt` and `README.txt`. Review GPL-3.0 source-code and redistribution requirements before distributing or deploying the application.
