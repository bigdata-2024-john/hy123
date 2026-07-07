# AGENTS.md

## Quick Start

```bash
corepack enable
pnpm install
pnpm dev          # opens app selector via turbo-run
```

## Requirements

- Node >=20.10.0 (pinned to 20.14.0 in `.node-version`)
- pnpm >=9.12.0 (enforced; npm/yarn blocked by preinstall hook)

## Key Commands

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `pnpm dev`        | Interactive app selector (turbo-run)             |
| `pnpm dev:antd`   | Dev server for Ant Design Vue app                |
| `pnpm dev:ele`    | Dev server for Element Plus app                  |
| `pnpm dev:naive`  | Dev server for Naive UI app                      |
| `pnpm dev:play`   | Dev server for playground                        |
| `pnpm build`      | Build all packages (turbo, uses 8GB heap)        |
| `pnpm build:antd` | Build Ant Design Vue app only                    |
| `pnpm lint`       | Lint via `vsh lint` (ESLint + Stylelint)         |
| `pnpm format`     | Format via `vsh lint --format`                   |
| `pnpm test:unit`  | Vitest unit tests (`--dom`, happy-dom env)       |
| `pnpm test:e2e`   | Playwright e2e tests (turbo)                     |
| `pnpm check:type` | Typecheck all packages (turbo run typecheck)     |
| `pnpm check`      | Full check suite (circular, deps, types, cspell) |
| `pnpm clean`      | Delete lockfile and node_modules                 |
| `pnpm reinstall`  | Clean + install                                  |

## Architecture

**Monorepo**: pnpm workspaces + Turborepo.

### Apps (`apps/`)

Three UI-framework variants sharing the same internal packages:

- `web-antd` — Ant Design Vue
- `web-ele` — Element Plus
- `web-naive` — Naive UI

Plus `playground/` (development playground) and `apps/backend-mock/` (Nitro-based mock API).

### Internal packages

- `internal/vite-config/` — shared Vite configuration
- `internal/tailwind-config/` — shared Tailwind CSS config
- `internal/lint-configs/` — ESLint, Stylelint, Prettier, Commitlint configs
- `internal/tsconfig/` — shared TypeScript configs
- `internal/node-utils/` — Node.js utilities

### Library packages (`packages/`)

- `packages/@core/` — core UI components (shadcn-ui, menu-ui, form-ui, tabs-ui, layout-ui, popup-ui) and base utilities (shared, icons, typings, design, preferences, composables)
- `packages/effects/` — higher-level features (access control, common-ui, hooks, layouts, plugins, request)
- `packages/stores/`, `packages/locales/`, `packages/preferences/`, `packages/utils/`, `packages/types/`, `packages/constants/`, `packages/icons/`, `packages/styles/`

### App imports

Apps use `#/*` path alias mapped to `./src/*` (via package.json `imports` field).

## Testing

- **Unit**: Vitest with happy-dom environment. E2e directories excluded from unit runs.
- **E2E**: Playwright, run via `turbo run test:e2e`.
- Run a single test file: `pnpm vitest run <path>` (uses root vitest.config.ts).

## Linting & Formatting

- **Pre-commit hook** (husky): runs workspace code-gen + lint-staged.
- **lint-staged**: Prettier + ESLint for JS/TS, Prettier + Stylelint for CSS/Vue/SCSS.
- **Commit messages**: validated by commitlint (Angular convention), use `pnpm commit` (czg) for interactive commit.
- ESLint config: `eslint.config.mjs` uses `@vben/eslint-config`.

## Important Gotchas

- `pnpm install` runs `pnpm -r run stub --if-present` as postinstall — internal packages must be stubbed before building.
- `pnpm build` uses `NODE_OPTIONS=--max-old-space-size=8192` — builds are memory-intensive.
- `.env.*local` files are global deps in turbo and gitignored.
- The `pnpm` catalog in `pnpm-workspace.yaml` centralizes dependency versions — use `catalog:` references, not hardcoded versions.
- Each app's typecheck uses `vue-tsc --noEmit --skipLibCheck`.
