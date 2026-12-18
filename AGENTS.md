# Agent Notes for Strtchy

Concise operating rules and pointers for AI agents working in this repo. Detailed docs live in [`docs/`](docs/):

- **Status, backlog & roadmap**: [`docs/status-and-roadmap.md`](docs/status-and-roadmap.md)
- **Architecture & implementation**: [`docs/architecture.md`](docs/architecture.md)
- **Deployment & ops**: [`docs/deployment.md`](docs/deployment.md)
- **REST API & MCP**: [`docs/api.md`](docs/api.md)
- **Design system**: [`docs/design-system.md`](docs/design-system.md)

---

## Hard Rules

- **NEVER start dev servers automatically** (`npm run dev`, `./scripts/dev.sh`, `vite dev`, `npx vite`). Assume the dev server is already running unless the user explicitly asks to start it.
- **Always follow [`docs/design-system.md`](docs/design-system.md)** for any UI work. The visual direction is **"Zen Athletic 80s"** (Evening/Morning themes, geometric sharp corners, warm retro athletic palette — not generic dark purple/emerald gradients).
- **Use Svelte 5 runes**: `$state()`, `$derived()`, `$props()`, and `onclick` (never `$:` or `on:click`).
- **Never run `npm run db:push` against production**: `db:push` is dev-only and can drop/recreate tables. Production changes must use tracked migrations (`npm run db:generate` → `npm run db:migrate`).

---

## Domain Naming Conventions

- **Movements**: Individual exercises (`movements` table, `mv_*` IDs).
- **Routines**: Ordered collections of movements with timing/audio settings (`routines`, `routine_movements`, `rt_*` / `rm_*` IDs).
- **Practices**: Workout instances (`practice_logs`, `practice_data`).
- **Sessions**: BetterAuth authentication sessions (`session` table) — do not confuse with practices.

---

## Key Code Pointers

- **Schema & DB**: `src/lib/db/schema.ts`, `src/lib/db/helpers/`, `scripts/db/run-migrations.ts`, `src/lib/seed/data.json` (37 movements, 6 routines).
- **Auth & Guards**: `src/lib/auth.ts` (BetterAuth v1 + `admin` plugin + official `better-auth/adapters/drizzle` + Resend password reset), `src/hooks.server.ts` (Sentry, JSON request logging, rate limiting, session, route guards), `src/lib/server/admin.ts` (`isAdmin`, `requireAdmin`), `scripts/db/set-admin.ts`, `src/lib/server/guest.ts` (guest cookie & claim).
- **Practice Player & Analytics**: `src/lib/composables/PracticeSession.svelte.ts`, `src/lib/composables/PracticeTimer.svelte.ts`, `src/lib/utils/audio.ts`, `src/lib/utils/wakeLock.ts`, `src/lib/utils/practice-analytics.ts`, `src/routes/practice/[id]/+page.svelte`, `src/routes/practices/+page.svelte`.
- **3D Art & Cues**: `src/lib/art/` (`index.ts`, `manifest.json`, `aliases.ts`), `static/assets/`, `static/audio/cues/`.
- **UI Shell & Landing i18n**: `src/components/ui/PageHeader.svelte`, `src/components/ui/AppFooter.svelte`, `src/components/ui/RoutineCard.svelte`, `src/components/ui/MovementCard.svelte`, `src/lib/components/LandingPage.svelte`, `src/lib/i18n/landing.ts`.
- **API & MCP**: `src/routes/api/`, `src/lib/api/`, `src/lib/mcp/server.ts`, `src/lib/validation/`.
- **Observability**: `src/hooks.server.ts`, `src/hooks.client.ts`, `src/lib/server/logger.ts`, `src/lib/analytics.ts`.

---

## Common Commands

```bash
npm run check          # svelte-kit sync + svelte-check
npm run build          # Production build

# Database (reads DATABASE_URL from .env)
npm run db:setup       # Push schema + seed dev DB
npm run db:reset       # Wipe dev DB + re-run setup
npm run db:backup      # SQL dump to ./backups/
npm run db:generate    # Generate migration from schema.ts diff
npm run db:migrate     # Apply pending migrations (production-safe)
npm run db:push        # Dev-only schema sync
```

---

## Production Deploy & Remote API

- **CI/CD**: Pushing to `main` builds and publishes `ghcr.io/cazdlt/strtchy:latest` via `.github/workflows/docker-ghcr.yml`. Monitor with `gh run list --limit 3` or `gh run watch <run-id> --exit-status`.
- **GCP VM (`strtchy-free` in `zdlt-strtchy`, `us-east1-b`)**: Managed over IAP SSH via `./scripts/gcp/remote.sh`:
  - `./scripts/gcp/remote.sh deploy` — `git pull --ff-only && ./scripts/docker/deploy.sh`
  - `./scripts/gcp/remote.sh restart` — recreate `strtchy` container + healthcheck
  - `./scripts/gcp/remote.sh env {list|set KEY=VALUE...|unset KEY...}` — manage `.env.production`
  - `./scripts/gcp/remote.sh {status|logs|ssh}` — inspect status, logs, or open shell
- **Remote API Key (`.env`)**: `FLORESTA_API_KEY` (value `strtchy_...`) is a personal API key for hitting the remote/homelab instance (`https://strtchy.zamoradelatorre.com` or `floresta.local`) via `Authorization: Bearer <key>`. No application code reads the `FLORESTA_API_KEY` env var name itself.

---

## Known Quirks

- PostCSS warnings during Vite build are expected and harmless.
- **Tailwind v4 `text-base` color collision**: `tailwind.config.js` maps `colors.base = "var(--color-base)"`, so Tailwind's `text-base` / `sm:text-base` compiles to `color: var(--color-base)` instead of `font-size: 1rem`. Never use `text-base` for font size — use `text-[1rem]` / `sm:text-[1rem]` (or omit to inherit body 1rem).
- `docs/internal/` is gitignored and holds local cost/deploy scratch notes.
- `src/lib/db/schema.ts` retains plural alias exports (`users`, `sessions`, `accounts`, `verifications`) temporarily for backward compatibility with older imports.
