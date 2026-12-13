# Status, Backlog & Roadmap

Single source of truth for where **Strtchy** stands today, what is next in the backlog, and how the architecture evolves over time.

---

## Current Status Snapshot

**State:** Live in production (Phase 1 — GCP Always Free VM) at `https://strtchy.kolibrika.com`.

| Area | Status | Notes |
| --- | --- | --- |
| Core product (movements, routines, practice player) | Live | 37 built-in movements, 6 routines, bilateral & transient edits |
| 3D art & voice cues | Live | Static 3D renders + normalized MP3 cues; video/live 3D in backlog |
| Auth, multi-tenancy & guest mode | Live | BetterAuth v1, Resend password reset, guest auto-claim; email verification & Google OAuth pending |
| REST API & MCP server | Live | `/api/*` + `/api/mcp` (16 tools, 3 resources, 1 prompt) |
| Phase 1 infra & backups | Live | GCP `e2-micro`, GHCR CI/CD, Cloudflare Tunnel, Litestream B2 |
| Observability & analytics | Shipped in code | Sentry + JSON logs + Umami; confirm live prod env vars & uptime monitor |
| Monetization (freemium) | Planned | Hevy-style Free vs Pro tier |
| Phase 2 (Postgres + Cloud Run) & Phase 3 (Capacitor) | Planned | Post-validation / pre-mobile store launch |

### Shipped & Working

- **Core Product**
  - Movement library with **37 built-in movements** and **6 built-in routines** seeded automatically, plus custom movements and routines per user.
  - Guided **Practice Player** (`PracticeSession.svelte.ts` + `PracticeTimer.svelte.ts`) supporting timed, rep-based, weighted, and resistance-band movements, bilateral left/right switching, configurable rests, transient pre-practice routine edits, screen Wake Lock, and session summaries.
  - **3D Movement Art & Routine Covers** rendered via the Thrixel/Three.js pipeline (`src/lib/art/`), plus broadcast-normalized MP3 **Voice Cues** with a profile toggle.
  - **PWA** via VitePWA (installable on mobile, offline asset caching).
  - **Design System**: "Zen Athletic 80s" aesthetic with Evening (dark) and Morning (light) themes ([`docs/design-system.md`](design-system.md)).
- **Auth, Multi-Tenancy & Onboarding**
  - BetterAuth v1 email/password authentication with CSRF protection, secure production cookies, rate limiting (`src/hooks.server.ts`), and Resend-backed password reset emails.
  - Multi-tenant ownership isolation on all user queries and mutations; built-in seed records (`isCustom: false`) are protected from user modification.
  - **Guest Practice Mode**: unauthenticated visitors can browse and practice built-in routines via an HttpOnly `strtchy_guest_id` cookie; guest practices are automatically claimed on signup/login.
  - Public English landing page (`/`), legal pages (`/terms`, `/privacy`), and custom error pages (`+error.svelte`, `error.html` with `requestId` reference); no cookie banner required (strictly necessary session/guest cookies only).
- **API & AI Integration**
  - Authenticated REST API (`/api/movements`, `/api/routines`, `/api/practices`, `/api/practices/stats`) supporting both session cookies and `Authorization: Bearer strtchy_...` API keys managed in `/profile`.
  - Streamable HTTP **MCP Server** (`/api/mcp`) exposing 16 tools, 3 resources, and 1 prompt (`design-recovery-routine`) for AI assistants.
- **Infrastructure & Observability**
  - Automated Docker builds via GitHub Actions pushing public `ghcr.io/cazdlt/strtchy:latest`.
  - GCP Always Free `e2-micro` VM (`us-east1-b`) with 2 GB swap, Cloudflare Tunnel (`cloudflared`), zero public inbound ports, IAP-only SSH, and Litestream continuous SQLite replication to Backblaze B2.
  - Healthcheck endpoint (`GET /api/health`), structured JSON server logs (`src/lib/server/logger.ts`), Sentry error tracking + error-only Session Replay + CI source map upload, and cookieless Umami analytics (`src/lib/analytics.ts`).

---

## Operational Verification Checklist (Phase 1 Launch)

Items still to verify/enable in live production:

- [ ] Smoke-test guest practice flow, signup/login auto-claim, and password reset email delivery in production.
- [ ] Verify Litestream WAL replication in Backblaze B2 and run a restore drill to a temporary file.
- [ ] Confirm `PUBLIC_SENTRY_DSN` and `PUBLIC_UMAMI_WEBSITE_ID` are set in VM `.env.production` (via `./scripts/gcp/remote.sh env set` + `restart`) and receiving live events.
- [ ] Configure external uptime monitor (UptimeRobot or Better Stack) against `https://strtchy.kolibrika.com/api/health`.
- [ ] Confirm `SENTRY_AUTH_TOKEN` is set in GitHub Actions secrets for CI source map uploads.

---

## Prioritized Backlog

### P1 — Auth & Onboarding

- **Email Verification**: Implement `sendVerificationEmail` via Resend and enable `requireEmailVerification: true` in `src/lib/auth.ts`.
- **Google OAuth**: Add Google social provider in BetterAuth for one-click signup/login.

### P2 — Product & Content

- **Multi-language (`en` / `es`)**: Expand `src/lib/i18n/` beyond landing copy and add a user locale switcher.
- **3D Art Next Tiers**: Evaluate looping exercise videos and/or live Three.js playback beyond static renders (see `spikes/3d-figures/FINDINGS.md`).
- **Practice History & Analytics**: Richer streaks, volume/time trends, and routine completion insights on `/practices`.
- **Routine Sharing / Templates**: Shareable read-only routine links or importable templates.

### P2 — Monetization (Hevy-Style Freemium)

- **Free Tier**: Core built-in routines, practice player, guest mode, and basic practice tracking.
- **Pro Tier**: Unlimited custom routines and movements, full practice history/analytics, and API/MCP access.

### P3 — Technical Debt & Cleanup

- Remove legacy schema alias exports (`users`, `sessions`, `accounts`, `verifications`) in `src/lib/db/schema.ts` once all imports use singular BetterAuth table names.
- Expand automated API/integration test coverage beyond `scripts/test/api.sh`.

---

## Long-Term Architecture Roadmap

1. **Phase 1 (Current — ~$0/mo)**: Single GCP Always Free `e2-micro` VM running Docker Compose (`strtchy` + `cloudflared` + `litestream`) with SQLite WAL on disk and secrets in `.env.production`.
2. **Optional Scale-Up (Multi-App / More RAM)**: Move the exact same Compose + Litestream + Cloudflare Tunnel stack to a **Hetzner Cloud `CX22`** (4 GB RAM, ~\$4.50/mo) with Dokploy, or resize the GCP VM in-place if 1 GB RAM becomes tight.
3. **Phase 2 (Pre-Mobile — Stateless Backend)**:
   - Migrate SQLite (`better-sqlite3`) to managed PostgreSQL (Neon, Supabase, or GCP Cloud SQL).
   - Move the container to stateless **GCP Cloud Run**.
   - Migrate secrets from `.env.production` to **GCP Secret Manager**.
4. **Phase 3 (Mobile App — Capacitor)**:
   - Package the SvelteKit app with Capacitor for **Google Play Store** distribution.
   - Authenticate via bearer tokens against `/api/*` and integrate native haptics, background audio, and local reminders.
