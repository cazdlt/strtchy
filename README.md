# Strtchy

A stretching and recovery routine tracker inspired by Hevy. Build custom movements and routines, run guided practices with timers, 3D visuals, and voice cues, and track recovery history across web, REST API, and MCP.

**Production:** [https://strtchy.kolibrika.com](https://strtchy.kolibrika.com)

---

## Features

- **Movement & Routine Library**: 37 built-in movements and 6 built-in routines out of the box, plus custom movements and routines per user.
- **Guided Practice Player**:
  - Timed, rep-based, weighted, and resistance-band exercises
  - Bilateral left/right side tracking with configurable switch timers
  - Configurable rest periods (Get Ready, between sets, between movements)
  - Transient pre-practice routine edits without overwriting saved routines
  - Broadcast-normalized MP3 voice cues, audio tones, and Screen Wake Lock
- **3D Movement Art & Routine Covers**: Custom 3D renders with Evening (dark) and Morning (light) "Zen Athletic 80s" themes.
- **Guest Mode + Account Claim**: Try built-in routines immediately without an account; guest practices automatically transfer when you sign up or log in.
- **REST API & MCP Server**: Bearer-key REST API (`/api/*`) and Streamable HTTP MCP server (`/api/mcp`) for AI assistants.
- **PWA**: Installable on mobile with offline asset support.

---

## Tech Stack

- **Frontend / SSR**: SvelteKit 2 + Svelte 5 (runes), Tailwind CSS v4, Phosphor Icons, VitePWA
- **Data**: SQLite (`better-sqlite3`, WAL mode) + Drizzle ORM
- **Auth & Email**: BetterAuth v1 + Resend (password resets)
- **Ops & Observability**: Docker Compose, GHCR, GCP Always Free VM, Cloudflare Tunnel, Litestream (Backblaze B2), Sentry, Umami

---

## Quick Start

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Initialize SQLite database (schema + 37 movements + 6 routines)
npm run db:setup

# 4. Start dev server
npm run dev
```

### Common Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local Vite dev server |
| `npm run check` | Run `svelte-check` TypeScript and Svelte checks |
| `npm run build` | Production build (`@sveltejs/adapter-node`) |
| `npm run db:setup` | Push schema and seed dev database (`./data/dev/local.db`) |
| `npm run db:reset` | Wipe dev database and re-run setup |
| `npm run db:backup` | Export SQLite snapshot to `./backups/` |
| `npm run db:migrate` | Run pending tracked SQL migrations (production-safe) |
| `npm run db:generate` | Generate a new Drizzle migration from `src/lib/db/schema.ts` |
| `npm run db:push` | Sync schema directly in dev (never use in production) |

---

## Documentation Map

| Document | Contents |
| --- | --- |
| [`docs/status-and-roadmap.md`](docs/status-and-roadmap.md) | Current production status, launch checklist, prioritized backlog, and Phase 1–3 roadmap |
| [`docs/architecture.md`](docs/architecture.md) | Directory layout, DB schema & migrations, auth/multi-tenancy, guest mode, practice player, 3D art, observability |
| [`docs/deployment.md`](docs/deployment.md) | GCP VM infra, CI/CD (GHCR), remote ops (`scripts/gcp/remote.sh`), env vars, Litestream backups, Resend DNS |
| [`docs/api.md`](docs/api.md) | REST API endpoints, auth, rate limits, and `/api/mcp` tools/resources/prompts |
| [`docs/design-system.md`](docs/design-system.md) | "Zen Athletic 80s" visual direction, color tokens, typography, and component patterns |
| [`AGENTS.md`](AGENTS.md) | Working rules, conventions, and quick pointers for AI coding agents |
| [`spikes/3d-figures/FINDINGS.md`](spikes/3d-figures/FINDINGS.md) | 3D character sculpting, rigging, posing, and headless Playwright rendering pipeline |
