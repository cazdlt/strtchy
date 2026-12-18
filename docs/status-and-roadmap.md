# Status, Backlog & Roadmap

Single source of truth for where **Strtchy** stands today, what is next in the backlog, and how the architecture evolves over time.

---

## Current Status Snapshot

**State:** Live in production on GCP Always Free VM (`e2-micro`) at `https://strtchy.kolibrika.com`.

| Area | Status | Notes |
| --- | --- | --- |
| Core product (movements, routines, practice player) | Live | 37 built-in movements, 8 built-in routines (incl. niche hook routines), direct `/routine/[id]/play` links |
| 3D art & voice cues | Live | Static 3D renders + normalized MP3 cues |
| Auth, multi-tenancy & guest mode | Live | BetterAuth v1, Google OAuth, Resend password reset, guest auto-claim |
| REST API & MCP server | Live | `/api/*` + `/api/mcp` (16 tools, 3 resources, 1 prompt); public `/integrations` docs page live |
| Hosting & backups | Live | GCP `e2-micro`, GHCR CI/CD, Cloudflare Tunnel, Litestream B2 (restore drill verified `2026-12-13 UTC`) |
| Observability, feedback & SEO | Live | Sentry + JSON logs + Uptime Monitor (`#11258524`, 60s) + Umami funnel events, SEO/sitemap/OG cards, and in-app feedback (`POST /api/feedback`) |
| Mobile | PWA Live | Mobile web/PWA audit in P0; Android app (Capacitor / Play Store) in P3 |
| Monetization | Later (P3) | Deferred until retention is validated (model TBD) |

### Shipped & Working

- **Core Product**
  - Movement library with **37 built-in movements** and **8 built-in routines** (including niche hook routines: *Post-Run Mobility*, *Desk Neck & Back Reset*, *Pre-Squat Warmup*, *Before-Bed Unwind*), plus custom movements and routines per user.
  - Direct-to-player shareable routine links (`/routine/[id]/play`) and **Copy Play Link** action on built-in routines (opens guided player immediately in guest mode with no login wall).
  - Guided **Practice Player** (`PracticeSession.svelte.ts` + `PracticeTimer.svelte.ts`) supporting timed, rep-based, weighted, and resistance-band movements, bilateral left/right switching, configurable rests, transient pre-practice routine edits, screen Wake Lock, and session summaries.
  - **3D Movement Art & Routine Covers** rendered via the Thrixel/Three.js pipeline (`src/lib/art/`), plus broadcast-normalized MP3 **Voice Cues** with a profile toggle.
  - **PWA** via VitePWA (installable on mobile, offline asset caching).
  - **Design System**: "Zen Athletic 80s" aesthetic with Evening (dark) and Morning (light) themes ([`docs/design-system.md`](design-system.md)).
- **Auth, Multi-Tenancy & Onboarding**
  - BetterAuth v1 email/password authentication with CSRF protection, secure production cookies, rate limiting (`src/hooks.server.ts`), Resend-backed password reset emails, and live **Google OAuth** (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`).
  - Multi-tenant ownership isolation on all user queries and mutations; built-in seed records (`isCustom: false`) are protected from user modification.
  - **Guest Practice Mode**: unauthenticated visitors can browse and practice built-in routines via an HttpOnly `strtchy_guest_id` cookie; guest practices are automatically claimed on signup/login (email/password and OAuth).
  - Public English landing page (`/`), `/integrations` docs page, legal pages (`/terms`, `/privacy`), custom error pages (`+error.svelte`, `error.html` with `requestId` reference), `robots.txt`, dynamic `/sitemap.xml`, OpenGraph/Twitter cards (`static/og-image.png`), and `WebApplication` JSON-LD; no cookie banner required (strictly necessary session/guest cookies only).
- **API, AI Integration & Feedback**
  - Authenticated REST API (`/api/movements`, `/api/routines`, `/api/practices`, `/api/practices/stats`) supporting both session cookies and `Authorization: Bearer strtchy_...` API keys managed in `/profile`.
  - Streamable HTTP **MCP Server** (`/api/mcp`) exposing 16 tools, 3 resources, and 1 prompt (`design-recovery-routine`) for AI assistants, documented on `/integrations` with copy-paste snippets.
  - **In-App Feedback** (`FeedbackModal.svelte` in footer + post-practice summary → `POST /api/feedback` → SQLite `feedback` table via migration `0004` + optional Resend email notification).
- **Infrastructure & Observability**
  - Automated Docker builds via GitHub Actions pushing public `ghcr.io/cazdlt/strtchy:latest`.
  - GCP Always Free `e2-micro` VM (`us-east1-b`) with 2 GB swap, Cloudflare Tunnel (`cloudflared`), zero public inbound ports, IAP-only SSH, and Litestream continuous SQLite replication to Backblaze B2 (restore drill verified `2026-12-13 UTC`: `PRAGMA integrity_check = ok`).
  - Healthcheck endpoint (`GET /api/health`), Sentry Uptime Monitor (`Strtchy Health`, `60s`), structured JSON server logs (`src/lib/server/logger.ts`), Sentry error tracking + error-only Session Replay + CI source map upload, and cookieless Umami analytics (`src/lib/analytics.ts`, including `landing_cta`, `guest_practice_start`, `practice_started`, `practice_completed`, `signup`, `guest_claimed`, `routine_created`, `api_key_created`).

---

## Prioritized Backlog

Prioritized for **0 → first active users** assuming AI-assisted implementation: code-heavy quick wins are pulled forward, while real bottlenecks (device testing, external setup, and human distribution) stay explicit.

### P0 — Pre-Traffic (Before Posting Publicly)

Must-haves before sending external traffic to `strtchy.kolibrika.com`:

- **Umami Funnel Events** *(done)*: `landing_cta`, `guest_practice_start`, `practice_started`, `practice_completed`, `signup`, `guest_claimed`, `routine_created`, `api_key_created`.
- **SEO & Social Sharing (OG Cards)** *(done)*: `static/robots.txt`, dynamic `/sitemap.xml`, canonical/meta tags, `WebApplication` JSON-LD, and `static/og-image.png` OG/Twitter cards.
- **In-App Feedback** *(done)*: `FeedbackModal.svelte` (footer + post-practice summary), `POST /api/feedback` -> SQLite `feedback` table (`0004`) + Resend email (`strtchy@kolibrika.com`).
- **Google OAuth** *(done)*: Live in production (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` configured in VM), automatic guest claim on OAuth callback, and "Continue with Google" button on `/login` and `/register`.
- **Litestream B2 Restore Drill** *(done `2026-12-13 UTC`)*: Verified active replication to `strtchy-prod` B2 bucket and non-destructive restore (`PRAGMA integrity_check = ok`).
- **Uptime Monitor** *(done `2026-12-13 UTC`)*: Sentry Uptime Monitor `Strtchy Health` (`#11258524`) active polling `GET https://strtchy.kolibrika.com/api/health` every 60s.
- **Mobile Web & PWA Audit** *(human device testing — only PWA installability left)*: End-to-end test on real phones (iOS Safari + Android Chrome) — landing, guest flow, Practice Player touch controls, Wake Lock, audio cues, and safe areas verified; only **PWA installability** check remains.

### P1 — Acquisition Assets (Fast to Ship, Unlock Distribution)

- **Routine Sharing & Direct-to-Player Links** *(done)*: `GET /routine/[id]/play` creates a guest/user practice directly and redirects into `/practice/[id]`, plus **Copy Play Link** button on built-in routines.
- **Niche Hook Routines** *(done)*: Added 4 built-in routines (*Post-Run Mobility*, *Desk Neck & Back Reset*, *Pre-Squat Warmup*, *Before-Bed Unwind*) reusing existing movements.
- **Public Integrations / MCP Docs Page** *(done)*: Public `/integrations` page with copy-paste Claude Code / Claude Desktop / Cursor / HTTP MCP configs, Hevy/Garmin workflow example, and REST API reference.
- **Multi-language (`en` / `es`) — UI, SEO & Catalog** *(done)*: `/es/...` routing via SvelteKit `reroute`, SSR `<html lang>` + cookie persistence, `EN / ES` switcher, bilingual `hreflang` + `/sitemap.xml`, full UI/docs/legal translations, and Spanish catalog for all 37 built-in movements & 8 routines.
- **Spanish Voice Cues (Audio MP3s)** *(done)*: Generated all 44 normalized Spanish voice cues (`static/audio/cues/es/*.mp3`, macOS `Paulina` + `-19 LUFS` loudnorm) and wired locale-aware cue loading in `AudioController` (`src/lib/utils/audio.ts`) + `/practice/[id]`.

### Pendientes Humanos / Ops (Solo intervención manual)

1. **Auditoría en dispositivo real (solo falta PWA)**:
   - Ya validados en móvil: flujo invitado, controles táctiles del player, Wake Lock, voice cues y safe areas.
   - Pendiente: verificar instalación **PWA** en **iOS Safari** y **Android Chrome**.
   - *(Opcional futuro)* Si en algún momento quieres redundancia externa fuera de Sentry, desplegar **Uptime Kuma** en tu home server apuntando a `https://strtchy.kolibrika.com/api/health`.

### Distribution & Growth Track (Main Human Bottleneck — Starts Right After P0)

- **User Testing (5–10 sessions)**: Watch real people complete a routine on mobile to catch player/copy friction early.
- **Wedge Niche**: Focus initial messaging on 1–2 concrete groups (e.g., runners, desk workers, or strength athletes using Hevy/Garmin + AI assistants).
- **Organic Channels**:
  - **X / Twitter**: Build-in-public demos, AI + MCP mobility workflows, and direct routine links.
  - **Reddit**: Share useful routines and workflows in `r/flexibility`, `r/running`, `r/bodyweightfitness`, and AI/MCP communities (value-first, not spam).
- **Paid Ads (Small Experiments)**: Once organic posts validate which angle converts best, run small targeted ad tests pointing directly to `/integrations` or a shareable routine link.

### P2 — Retention & Ecosystem (Post-First Users)

- **Practice Reminders**: Web Push notifications and/or optional email reminders (via Resend) to drive repeat sessions.
- **MCP Server Expansion**: Add prompts, tools, and workflow ergonomics based on real usage from early AI/fitness users.
- **Practice History & Analytics** *(done)*: Streaks (`active_today` / `at_risk` / `inactive` in IANA time zone), 12-week consistency grid, range-adaptive volume trends (`7d`/`30d`/`90d`/`all`), period deltas, and interactive routine/movement breakdowns on `/practices` + `/api/practices/stats` + MCP.
- **IAM & Role-Based Access Control (RBAC)** *(admin done; coach deferred)*: BetterAuth `admin` plugin (`user` / `admin` roles, ban enforcement across sessions & API keys, `scripts/db/set-admin.ts`, and `/admin` console for metrics, feedback triage, and user access). Instructor/coach accounts remain deferred until demand is validated.

### P3 — Later (After Validated Repeat Usage)

Revisit once there is consistent repeat usage (e.g., ~30+ users practicing across multiple weeks):

- **Android App (Capacitor → Google Play Store)**: Package the SvelteKit app with Capacitor for Android first (iOS stays on PWA initially), authenticating via bearer tokens against `/api/*` with native haptics, background audio, and local reminders. Does not require migrating off the current VM/SQLite stack.
- **Monetization**: Define pricing model and tier boundaries once real usage patterns are clear.
- **3D Art Next Tiers**: Evaluate looping exercise videos and/or live Three.js playback beyond static renders (see `spikes/3d-figures/FINDINGS.md`), only if real user feedback shows static renders + voice cues aren't enough.
- **Email Verification**: Implement `sendVerificationEmail` via Resend and enable `requireEmailVerification: true` in `src/lib/auth.ts` if spam/abuse warrants signup friction.
- **Backend Scaling** *(only when triggered by RAM/concurrency limits)*:
  - First step if 1 GB RAM gets tight: move the same Compose + SQLite + Litestream + Cloudflare Tunnel stack to a **Hetzner Cloud `CX22`** (4 GB RAM, ~\$4.50/mo) or resize the GCP VM.
  - Stateless scale-out (if ever needed): migrate SQLite to managed PostgreSQL, move container to GCP Cloud Run, and move secrets to GCP Secret Manager.
- **Technical Debt & Cleanup**:
  - Remove legacy schema alias exports (`users`, `sessions`, `accounts`, `verifications`) in `src/lib/db/schema.ts` once all imports use singular BetterAuth table names.
  - Expand automated API/integration test coverage beyond `scripts/test/api.sh`.
