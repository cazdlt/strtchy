# Architecture & Implementation Details

Technical reference for how **Strtchy** is structured and implemented. For visual design rules, see [`docs/design-system.md`](design-system.md). For REST/MCP contracts, see [`docs/api.md`](api.md). For infrastructure and deployment, see [`docs/deployment.md`](deployment.md).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | SvelteKit 2 + Svelte 5 (runes mode), `@sveltejs/adapter-node` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite` / `@tailwindcss/postcss`), Phosphor Icons (`phosphor-svelte`) |
| Database | SQLite (`better-sqlite3`, WAL mode) + Drizzle ORM |
| Auth | BetterAuth v1 (`better-auth/adapters/drizzle` + `sveltekitCookies`) |
| Validation | Zod v4 (`src/lib/validation/`) |
| Observability | `@sentry/sveltekit` (errors, traces, error-only replay), structured JSON stdout logs, Umami analytics |
| PWA | `vite-plugin-pwa` |

---

## Directory Layout

```text
src/
├── hooks.server.ts           # Sentry init/handle, request logging, rate limiting, session, route guards
├── hooks.client.ts           # Client Sentry + error-only Session Replay
├── error.html                # Static fallback page for fatal root-layout errors
├── routes/
│   ├── +layout.svelte        # Global shell, theme, Umami script
│   ├── +error.svelte         # App error boundary (404/403/429/500+) with requestId reference
│   ├── +page.svelte          # Landing page (anon) or dashboard (authenticated)
│   ├── login/, register/, forgot-password/, reset-password/
│   ├── movements/, movement/[id]/, movement/[id]/edit/, movement/create/
│   ├── routines/, routine/[id]/, routine/[id]/edit/, routine/create/
│   ├── practice/[id]/        # Guided practice player + summary/
│   ├── practices/            # Authenticated practice history
│   ├── profile/              # User preferences, voice cues toggle, API key management
│   ├── privacy/, terms/      # Legal pages
│   └── api/
│       ├── health/           # Public DB healthcheck
│       ├── movements/        # Movements CRUD
│       ├── routines/         # Routines CRUD
│       ├── practices/        # Practice logs CRUD + stats/
│       └── mcp/              # Streamable HTTP MCP server (JSON-RPC 2.0)
├── components/               # Practice player & UI components
└── lib/
    ├── auth.ts               # BetterAuth server config + Resend password reset
    ├── analytics.ts          # Umami custom event helper
    ├── theme.svelte.ts       # Dark/light theme state
    ├── art/                  # 3D movement art manifest & alias resolver
    ├── api/                  # Bearer token auth, API key hashing, error formatting
    ├── composables/          # PracticeSession.svelte.ts, PracticeTimer.svelte.ts
    ├── db/                   # Drizzle client, schema.ts, helpers/
    ├── i18n/                 # Typed copy dictionaries (landing.ts)
    ├── mcp/server.ts         # MCP tools, resources, and prompts
    ├── seed/                 # Built-in seed data (37 movements, 6 routines)
    ├── server/               # guest.ts, logger.ts, rate-limit.ts
    ├── utils/                # audio.ts, formatting.ts, id.ts, scroll.ts, wakeLock.ts
    └── validation/           # Zod schemas & parsing helpers

scripts/
├── dev.sh                    # Sources .env and runs npm run dev
├── generate-audio-cues.js    # Voice cue generation utility
├── db/                       # setup.sh, reset.sh, backup.sh, seed.ts, run-migrations.ts
├── docker/                   # deploy.sh (prod VM), start.sh, upgrade.sh
├── gcp/                      # provision-vm.sh, remote.sh (IAP SSH ops)
└── test/api.sh               # End-to-end API & MCP test script

drizzle/                      # Versioned SQL migrations + meta/_journal.json
spikes/3d-figures/            # Thrixel/Three.js 3D character & pose pipeline (see FINDINGS.md)
```

---

## Domain Model & Database Schema

Defined in [`src/lib/db/schema.ts`](../src/lib/db/schema.ts).

### Terminology

- **Movements**: Individual exercises (`timed`, `reps`, `weighted`, `resistance_band`).
- **Routines**: Ordered collections of movements with timing/audio/wake-lock settings.
- **Practices**: Completed or in-progress workout sessions (`practice_logs` + `practice_data`).
- **Sessions**: Authentication sessions (`session` table) — distinct from practices.

### Key Tables

| Table | Purpose |
| --- | --- |
| `user`, `session`, `account`, `verification` | BetterAuth tables. `user` also stores `preferences` JSON (`autoAdvance`, `audioEnabled`, `voiceEnabled`, `keepAwake`) and hashed API key metadata (`apiKeyHash`, `apiKeyPrefix`, `apiKeyCreatedAt`, `apiKeyLastUsedAt`). |
| `movements` | Built-in (`isCustom: false`, `userId: null`) and user-created (`isCustom: true`, `userId`) exercises with bilateral flags, `switchSidesDuration`, `timePerRep`, `equipment`, and `metadata`. |
| `routines` | Built-in and custom routines with `restBetweenMovements`, `restBetweenSets`, `autoAdvance`, `audioEnabled`, and `keepAwake`. |
| `routine_movements` | Join table defining movement `order`, `target` (`{ type, value, unit?, customTag? }`), `sets`, `isBilateral`, `switchSidesDuration`, `weight`, `weightUnit`, and `notes`. |
| `practice_logs` | Practice session header linked to `routineId` and either `userId` (authenticated) or `guestId` (guest mode). |
| `practice_data` | Per-set records. **Snapshots movement metadata** (`movementId`, `movementName`, `movementType`, `targetType`, `targetValue`) at practice time so history remains intact even if a movement or routine is later edited or deleted. |

### Database Paths & Seed Data

- **Development**: `./data/dev/local.db` (via `DATABASE_URL` in `.env`)
- **Production (Docker)**: `/app/data/prod/local.db` (mapped from `./data` volume)
- **Built-in Seed**: **37 movements** and **6 routines** in [`src/lib/seed/data.json`](../src/lib/seed/data.json), loaded idempotently by `scripts/db/seed.ts`.

### Migrations (`db:migrate` vs `db:push`)

Migrations live in `drizzle/*.sql` with journal metadata in `drizzle/meta/_journal.json` and applied hashes stored in SQLite's `__drizzle_migrations` table.

The canonical runner is [`scripts/db/run-migrations.ts`](../scripts/db/run-migrations.ts):
- **Fresh DB**: Applies baseline (`0000_*.sql`) and subsequent schema migrations; skips data-only backfills on empty tables when appropriate.
- **Existing DB**: Skips baseline if tables exist; applies pending migrations idempotently by hash.

**Workflow for schema changes:**
1. Edit `src/lib/db/schema.ts`.
2. For quick local dev iteration: `npm run db:push` (dev only — can drop/recreate tables and lose data).
3. For tracked production changes: `npm run db:generate` → test locally with `npm run db:migrate` → commit `drizzle/` files → production deploy runs `npm run db:migrate` automatically.

---

## Authentication, Multi-Tenancy & Guest Mode

### Request Pipeline (`src/hooks.server.ts`)

Every request passes through `sequence(Sentry.sentryHandle(), requestObservabilityHandle, appHandle)`:
1. **Request ID & Logging**: Assigns `requestId` from `cf-ray` / `x-request-id` or random UUID, logs single-line JSON via `src/lib/server/logger.ts` (suppressing noisy static asset 2xx logs), and attaches `x-request-id` to responses.
2. **Rate Limiting** (`src/lib/server/rate-limit.ts`):
   - Auth `POST` endpoints (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/api/auth/*`): **15 req/min per IP+path**.
   - `/api/*`: **60 req/min per IP**.
3. **Session Resolution**: Fetches BetterAuth session into `event.locals.user` / `event.locals.session` and tags Sentry user ID.
4. **Route Guards**: Unauthenticated requests to `/routine/create`, `/routine/*/edit`, `/movement/create`, `/movement/*/edit`, `/practices`, `/profile`, and `/admin` redirect to `/login?redirectTo=...`. Authenticated non-admin requests to `/admin` return `403 Forbidden`.

### BetterAuth (`src/lib/auth.ts`)

- Uses official `drizzleAdapter(db, { schema, provider: "sqlite" })`, the `admin({ defaultRole: "user", adminRoles: ["admin"] })` plugin, and `sveltekitCookies(getRequestEvent)`.
- Enforces `BETTER_AUTH_SECRET` on startup in production (`NODE_ENV === "production"` and `!building`).
- Enforces `disableCSRFCheck: false` and `useSecureCookies: process.env.NODE_ENV === "production"`.
- Password reset emails are sent via **Resend** (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`); if unset locally, reset URLs log to stdout as JSON.

### Admin Console & RBAC (`src/lib/server/admin.ts`, `/admin`)

- `user.role` (`user` | `admin`) and `user.banned` / `banReason` / `banExpires` are managed by BetterAuth's `admin` plugin.
- `isAdmin`, `requireAdmin`, and `requireAdminApi` guard server loads, form actions, and admin endpoints; `validateApiKey` rejects banned users.
- `/admin` (English-only, `noindex`, excluded from localization/sitemap) provides operational overview metrics, a filterable feedback inbox, and user role/ban management with self-demote and self-ban protections.

### Multi-Tenancy & Ownership

- Queries for movements and routines return built-in records (`isCustom: false`) plus records owned by `user.id`.
- Mutations verify ownership (`userId === user.id`) and reject edits/deletes on built-in seed data or another user's records (`403 Forbidden`).

### Guest Practice Mode (`src/lib/server/guest.ts`)

- Unauthenticated users can preview and practice built-in routines.
- A server-issued HttpOnly `strtchy_guest_id` cookie tags `practice_logs.guest_id`.
- On signup or login, any guest `practice_logs` matching the cookie are automatically reassigned to the authenticated `userId` and the cookie is cleared.

---

## Practice Player Architecture

Practice execution state is managed by Svelte 5 rune-based classes rather than monolithic page state:

- **`PracticeSession` (`src/lib/composables/PracticeSession.svelte.ts`)**:
  - Snapshots the routine's movements and timing settings at session start (supporting transient pre-practice edits without mutating the saved routine unless the user saves changes).
  - Tracks `currentMovementIndex`, `completedSets`, `skippedSets`, `setRatings`, `targetOverrides`, `notes`, and session `settings` (`autoPlay`, `audioEnabled`, `voiceEnabled`, `keepAwake`).
  - Coordinates `PracticeTimer`, `AudioController`, and `WakeLockManager`.
- **`PracticeTimer` (`src/lib/composables/PracticeTimer.svelte.ts`)**:
  - Drives countdowns for Get Ready (3s), timed exercises, bilateral side switches, between-set rests, and between-movement rests.
- **Bilateral Handling**:
  - Bilateral exercises track `left` and `right` sides separately per set (`${movementId}-${setNumber}-${side}`).
  - Both sides must complete for a set to finish, with a configurable `switchSidesDuration` transition between sides and rest between sets.
- **Audio & Voice Cues (`src/lib/utils/audio.ts`)**:
  - Combines Web Audio tones with preloaded, broadcast-normalized MP3 voice prompts in `static/audio/cues/`.
  - Controlled independently by `audioEnabled` and `voiceEnabled` preferences.
- **Wake Lock (`src/lib/utils/wakeLock.ts`)**:
  - Uses the Screen Wake Lock API to keep mobile screens awake during active practice when `keepAwake` is enabled.

---

## 3D Art & Media Assets

- Static 3D movement renders and routine covers live in `static/assets/movements/` and `static/assets/routines/`, with fallback SVGs in `src/lib/assets/movements/`.
- [`src/lib/art/index.ts`](../src/lib/art/index.ts), `manifest.json`, and `aliases.ts` resolve movement IDs and legacy movement names to their 3D renders and voice cue files.
- User-uploaded custom movement illustrations are stored in `static/uploads/movements/` (mounted as a persistent Docker volume in production).
- The offline 3D character sculpting, rigging, posing, and headless Playwright rendering pipeline is documented in [`spikes/3d-figures/FINDINGS.md`](../spikes/3d-figures/FINDINGS.md).

---

## Observability & Analytics

- **Sentry (`@sentry/sveltekit`)**:
  - Project `kolibrika/strtchy` (`javascript-sveltekit`).
  - Server (`src/hooks.server.ts`) and client (`src/hooks.client.ts`) error tracking + performance tracing (`PUBLIC_SENTRY_TRACES_SAMPLE_RATE=0.1` in prod).
  - Error-only Session Replay (`replaysSessionSampleRate: 0`, `replaysOnErrorSampleRate: 1.0`, `maskAllText: true` by default).
  - Source maps uploaded at CI build time via Vite plugin + BuildKit secret `sentry_auth_token`.
  - Free-plan guardrails: continuous profiling and Sentry log ingestion are intentionally omitted.
- **Structured Logging (`src/lib/server/logger.ts`)**:
  - Single-line JSON logs to stdout (`requestId`, `method`, `path`, `routeId`, `status`, `durationMs`, `auth` mode, and domain events).
- **Umami Analytics (`src/lib/analytics.ts`, `src/routes/+layout.svelte`)**:
  - Cookieless script loaded directly from `PUBLIC_UMAMI_SRC` (`https://cloud.umami.is/script.js` by default) only when `PUBLIC_UMAMI_WEBSITE_ID` is set — intentionally not proxied first-party so user adblockers and tracking protection are respected.
  - Custom product events: `practice_started`, `practice_completed`, `guest_claimed`, `signup`, `routine_created`.
  - **Cloudflare Web Analytics (RUM)** auto-injection is disabled on the `kolibrika.com` zone (`rum: off`, `auto_install: false`) to avoid duplicating Umami and triggering CORS/SRI console errors when `static.cloudflareinsights.com` is blocked by DNS/adblockers.
- **Practice Analytics Engine (`src/lib/utils/practice-analytics.ts`, `src/lib/db/helpers/practices.ts`)**:
  - Pure aggregation for `active_today` / `at_risk` / `inactive` streaks, 84-day (12-week) consistency matrix, range-adaptive volume series (`7d` / `30d` / `90d` / `all`), and period-over-period deltas.
  - Uses the `strtchy_tz` IANA time zone cookie (synced from the client) for DST-accurate day bucketing, backed by composite SQLite indexes on `practice_logs(user_id, started_at)` and `practice_data(practice_log_id, status)`.
