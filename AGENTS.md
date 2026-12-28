# AGENTS.md — Chess AI Coach

This file defines repository-wide guidance for AI agents. Follow it alongside any more specific `AGENTS.md` files in subdirectories. When instructions conflict, follow the most specific applicable repository instruction and preserve existing project conventions.

## OpenSpec Workflow

OpenSpec is the source of truth for system behavior and planned changes:

- `openspec/specs/` documents behavior that exists today.
- `openspec/changes/<change-name>/` documents proposed work before implementation.
- `openspec/changes/archive/` stores completed change records.
- `openspec/config.yaml` selects the workflow schema. Follow it; do not change it unless asked.

For feature work or behavior changes:

1. Check current plans and specs with `openspec list --json` and `openspec list --specs --json` before designing or editing.
2. If the request is a new feature or behavioral change, use the applicable OpenSpec workflow to create or continue a change before implementation. Do not treat a user request as permission to skip required planning artifacts.
3. Keep specs normative and scenario-based. Update delta specs with the change; do not rewrite unrelated specifications.
4. Implement only after the user asks to implement or an applicable workflow explicitly directs implementation.
5. Verify implementation against the change's requirements and project checks. Do not claim unrun checks passed.
6. Archive only when the user asks or the selected OpenSpec workflow explicitly includes archiving. Archiving syncs completed behavior into main specs.

For documentation of existing behavior, update or add files under `openspec/specs/` directly; do not create a change proposal unless the user asks for one. Validate OpenSpec artifacts with `openspec validate --all` when practical. Use OpenSpec CLI and installed OpenSpec skills rather than hand-inventing artifact formats.

## 1. Project Overview

Chess AI Coach is a web-first application for after-game chess analysis, designed with future mobile clients in mind. Players can import PGNs from Lichess and Chess.com, review moves with Stockfish evaluations, and receive natural-language coaching from an LLM.

Keep chess rules and analysis domain logic reusable outside the web app so future clients can share the same core behavior.

## 2. Tech Stack & Build System

- **Monorepo:** Turborepo with pnpm workspaces.
- **Frontend and backend:** Nuxt 3, Vue 3 Composition API, and Nuxt's Nitro server.
- **State management:** Pinia. Model each chess move as a sequential state transition.
- **Styling:** Tailwind CSS.
- **Chess rules and move handling:** `chess.js`, wrapped by shared packages.
- **Language:** TypeScript with strict mode enabled.

Use existing workspace packages and scripts. Do not add dependencies or build tools without a concrete need; prefer existing platform and package capabilities.

## 3. Monorepo Architecture & Boundaries

### `apps/web`

- Owns the Nuxt application: pages, layouts, routing, client-facing orchestration, and Nitro API routes.
- May render chess state and dispatch user intent to shared domain APIs.
- **Must never contain raw chess calculation or rule logic.** Import that behavior from `@chess-coach/chess-core`.
- Must not access secrets or call privileged external services directly from browser code.

### `packages/chess-core`

- Owns shared chess domain types, `chess.js` integration, move/state logic, and the `useGameAnalysisStore` Pinia store.
- Exposes a deliberate public API consumed by `apps/web` and potential future clients.
- Avoids Nuxt-specific runtime dependencies where possible, keeping domain logic portable.

### `packages/ui`

- Owns reusable Vue UI components shared across applications.
- Components accept typed props and emit typed events; keep domain decisions and chess calculations outside presentation components.
- May depend on shared design conventions, but must not depend on `apps/web` internals.

### Dependency direction

- `apps/web` may depend on `@chess-coach/chess-core` and `@chess-coach/ui`.
- Shared packages must not import from `apps/web`.
- Keep package boundaries explicit through workspace dependencies and package exports; avoid reaching into another package's private source paths.

## 4. Domain Logic: Chess as Sequential Logic

Treat `useGameAnalysisStore` as the authoritative state machine for an analyzed game. The current game position is state; each accepted move advances that state, producing the next position (including its FEN representation). A clock tick is not itself a chess move unless the domain explicitly models clock state.

- Represent transitions explicitly: validate/apply a move through a store action, then update the authoritative position and related history consistently.
- Keep enough history to support navigation and after-game review; derive position from the established state model rather than duplicating mutable sources of truth.
- **Getters are combinational logic:** derive values from current store state without mutating it.
- **Actions are state transitions:** apply validated domain changes in a predictable order.
- Keep domain calculations deterministic and side-effect-free where practical. Isolate unavoidable effects—network access, persistence, engine processes—behind explicit service boundaries, not inside getters.
- Do not let UI components mutate `chess.js` instances or bypass store transitions.

## 5. Coding Conventions & Vue 3 Rules

- Use `<script setup lang="ts">` in Vue single-file components.
- Use TypeScript strict mode; avoid `any` and unsafe casts unless a narrow, documented boundary requires them.
- Prefer Vue 3 Composition API and composables over Options API.
- Keep components focused on presentation and user interaction; put complex state transitions in Pinia and domain behavior in `packages/chess-core`.
- Use Nuxt `useFetch` or `$fetch` for application API calls, following the existing server/client patterns.
- Validate external and user-provided data at trust boundaries, including imported PGN and API payloads.
- Follow existing naming, formatting, accessibility, and testing conventions. Prefer the smallest change that solves the requested problem.

## 6. Backend & Security Rules (Nitro)

- Calls to external services—including Lichess, Chess.com, OpenAI, and Claude—must be initiated by Nitro handlers under `apps/web/server/api/` (or an existing server-only service called by those handlers). Never call privileged services directly from browser code.
- Keep API keys and other secrets server-only. Never expose `.env` values through Vue code, public runtime config, rendered payloads, logs, or client responses.
- Use Nuxt private runtime configuration for secrets; expose only intentionally public, non-sensitive configuration through public runtime config.
- Validate request input, constrain upstream requests, handle provider errors safely, and return only data required by the client.
- Do not treat CORS as a substitute for authentication, authorization, or secret protection.

## 7. Agent Directives

### Do

- Inspect nearby code and follow existing repository patterns before changing files.
- Follow the OpenSpec workflow above for features and behavior changes; keep current specs aligned with implemented behavior.
- Check the relevant package scripts and run typechecking/tests when the environment permits. `turbo typecheck` is a command to run, not a substitute for actual verification; never claim it passed unless it was run successfully.
- Keep UI components presentation-focused and let Pinia/store actions coordinate complex state transitions.
- Keep shared chess behavior in `@chess-coach/chess-core`.
- Report checks that could not be run and any remaining assumptions clearly.

### Don't

- Don't add raw chess calculations to `apps/web`.
- Don't mutate `chess.js` instances from Vue components; perform mutations through `useGameAnalysisStore` actions.
- Don't put network or other side effects in getters or computed derivations.
- Don't expose `.env` variables, provider keys, or privileged calls to client code.
- Don't add a separate backend framework such as Express; use Nuxt's built-in Nitro server.
- Don't introduce abstractions, dependencies, or unrelated refactors without a clear need.
