# Production & Deployment Readiness

This document tracks the security hardening, infrastructure architecture, backup strategy, and post-launch roadmap for **Strtchy**.

---

## Hardened & Implemented

The core multi-tenancy, authentication, onboarding, and container persistence blockers are resolved:

- **Multi-Tenancy & Ownership Isolation**: User queries and mutations (`routines`, `movements`, `practices`) are scoped by `userId` with ownership verification, protecting built-in seed data (`isCustom: false`).
- **Server Route Guards**: `src/hooks.server.ts` enforces authenticated access on protected routes (`/practices`, `/routine/create`, `/movement/create`, `/profile`, and edit routes).
- **Guest Practice Mode (Option A)**: Unauthenticated visitors can browse and practice built-in routines via an HttpOnly `strtchy_guest_id` cookie (`practice_logs.guest_id`) without seeing `/practices`. On sign-up or login, guest practices are automatically claimed by the authenticated account.
- **Public Landing & Legal Pages**: `/` renders the English Zen Athletic 80s landing page for unauthenticated visitors, with `/terms` and `/privacy` linked from the footer and auth forms. No cookie banner is required because only strictly necessary session/guest cookies are used.
- **Rate Limiting**: Auth and API endpoints are protected against brute-force and abuse.
- **CSRF & Secure Cookies**: BetterAuth (`src/lib/auth.ts`) enforces `disableCSRFCheck: false` and `useSecureCookies: process.env.NODE_ENV === "production"`.
- **`BETTER_AUTH_SECRET` Runtime Check**: `src/lib/auth.ts` reads `process.env.BETTER_AUTH_SECRET` and throws an error on startup if missing in production (`NODE_ENV === "production"` and `!building`), keeping the dev fallback only for non-production environments.
- **Persistent Uploads Volume**: `docker-compose.yml` mounts `./uploads:/app/static/uploads` alongside `./data:/app/data` so uploaded movement illustrations survive container restarts.
- **Healthcheck Endpoint**: `GET /api/health` (`src/routes/api/health/+server.ts`) runs `SELECT 1` against SQLite via Drizzle and returns `200 { status: "ok", db: "connected", dbLatencyMs, uptimeSeconds, memoryMb, timestamp }` or `503` on failure.
- **Observability & Cookieless Analytics**:
  - **Sentry (`@sentry/sveltekit`)**: Project `kolibrika/strtchy` (`javascript-sveltekit`). Client (`src/hooks.client.ts`) and server (`src/hooks.server.ts`) error tracking, performance tracing, and error-only Session Replay (`replaysSessionSampleRate: 0`, `replaysOnErrorSampleRate: 1.0`, `maskAllText: true` by default) without default PII, configured at runtime via `PUBLIC_SENTRY_DSN`, `PUBLIC_SENTRY_ENVIRONMENT`, and `PUBLIC_SENTRY_TRACES_SAMPLE_RATE` (`0.1` in production to stay within Sentry's free Developer plan quotas; continuous profiling and Sentry log ingestion are intentionally omitted). Source maps are uploaded during CI builds (`Dockerfile` + `.github/workflows/docker-ghcr.yml`) when `SENTRY_AUTH_TOKEN` is set in GitHub Actions secrets.
  - **Structured JSON Server Logging**: `src/lib/server/logger.ts` and `src/hooks.server.ts` emit single-line JSON logs with `requestId` (`cf-ray` / `x-request-id`), HTTP method, route, status, `durationMs`, auth mode (`user`/`guest`/`anon`), and structured product events.
  - **Umami Cookieless Analytics**: Conditionally loaded in `src/routes/+layout.svelte` via `PUBLIC_UMAMI_WEBSITE_ID` (and optional `PUBLIC_UMAMI_SRC`), with `src/lib/analytics.ts` tracking `practice_started`, `practice_completed`, `guest_claimed`, `signup`, and `routine_created`.

---

## Phase 1 Infrastructure ($0/mo GCP Always Free `e2-micro`)

- **Compute**: GCP Compute Engine `e2-micro` (1 GB RAM) in **`us-east1`** (South Carolina — lowest latency to Colombia among the 3 Always Free regions `us-east1`, `us-central1`, `us-west1`).
- **Storage & IP**: `30 GB pd-standard` boot disk (included in Always Free) + ephemeral IPv4 (no reserved static IP).
- **Memory Headroom**: `2 GB` swapfile (`vm.swappiness=10`) configured on boot. No Dokploy or in-VM `docker build` so RAM stays free for the runtime containers.
- **CI/CD Container Builds**: [`.github/workflows/docker-ghcr.yml`](../.github/workflows/docker-ghcr.yml) builds the production Docker image on GitHub Actions and pushes `ghcr.io/cazdlt/strtchy:latest` to GHCR (without committing any build artifacts to Git). The VM runs [`scripts/docker/deploy.sh`](../scripts/docker/deploy.sh) (pull, restart, migrate, healthcheck — never `docker build`).
- **Ingress & TLS**: **Cloudflare Tunnel** (`cloudflared` sidecar via `--profile tunnel`) connects outbound to Cloudflare and routes `https://yourdomain.com` → `http://strtchy:4173`. Zero public inbound ports (`80`, `443`, `3000`) are opened, and ephemeral IP changes never break DNS.
- **Provisioning & Remote Ops**: Reproducible one-shot VM setup at [`scripts/gcp/provision-vm.sh`](../scripts/gcp/provision-vm.sh), and day-to-day remote management over IAP SSH at [`scripts/gcp/remote.sh`](../scripts/gcp/remote.sh) (`deploy`, `restart`, `env list|set|unset`, `status`, `logs`, `ssh`). For optimal IAP tunnel upload throughput on macOS, `remote.sh` sets `CLOUDSDK_PYTHON_SITEPACKAGES=1` (pair with `brew install numpy`).

### Secrets Management (`.env.production`)

- **Phase 1 (VM-based — GCP Always Free / Hetzner)**: Secrets live exclusively in `.env.production` on the VM (`chmod 600`, gitignored), backed up in a personal password manager. All Compose services (`strtchy`, `cloudflared`, `litestream`) read directly from `env_file: [.env.production]`, and [`scripts/docker/deploy.sh`](../scripts/docker/deploy.sh) enforces `chmod 600`, validates `BETTER_AUTH_SECRET`, and automatically enables `--profile tunnel` (when `TUNNEL_TOKEN` is set) and `--profile backup` (when `LITESTREAM_B2_BUCKET` is set). Keeping secrets in `.env.production` avoids GCP IAM coupling so the exact same stack migrates cleanly to Hetzner/Dokploy if needed.
- **Phase 2 (Cloud Run)**: Migrate secrets to **GCP Secret Manager** mounted natively as environment variables when moving to stateless containers.

### VM Security Checklist

- [ ] **Zero Public Inbound Ports**: `strtchy` binds to `127.0.0.1:4173`; all public traffic enters via Cloudflare Tunnel (`cloudflared`).
- [ ] **SSH via IAP Only**: GCP firewall + UFW restrict port `22` to Google Cloud IAP (`35.235.240.0/20`) — not open to `0.0.0.0/0`.
- [ ] **Automatic OS Patching**: `unattended-upgrades` enabled automatically by `provision-vm.sh`.
- [ ] **Secrets**: Store `.env.production` on the VM with `chmod 600` (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `TUNNEL_TOKEN`, `LITESTREAM_B2_*`), never committed to git.

---

## Continuous SQLite Backups (Backblaze B2 + Litestream)

Strtchy uses SQLite (`better-sqlite3` in WAL mode) stored at `/app/data/prod/local.db`.

- **Replication**: `docker-compose.yml` includes a `litestream` sidecar (`litestream/litestream:0.3`) under `profiles: ["backup"]`, configured by `litestream.yml` to continuously stream WAL changes to **Backblaze B2** (S3-compatible API).
- **Enabling in Production**:
  1. Create a private Backblaze B2 bucket and an Application Key restricted to that bucket (read/write).
  2. Set `LITESTREAM_B2_BUCKET`, `LITESTREAM_B2_ENDPOINT`, `LITESTREAM_B2_ACCESS_KEY_ID`, and `LITESTREAM_B2_SECRET_ACCESS_KEY` in `.env.production`.
  3. Deploy/restart the stack (auto-enables `--profile backup` when `LITESTREAM_B2_BUCKET` is set):
     ```bash
     ./scripts/docker/deploy.sh
     ```
- **Restore**: Run `litestream restore -o /app/data/prod/local.db s3://$LITESTREAM_B2_BUCKET/strtchy/local.db` (with `-config /etc/litestream.yml`) before starting the app container on a fresh host.

---

## Transactional Email (Resend + Cloudflare DNS)

Password reset emails are sent via **Resend** in `src/lib/auth.ts` (`sendResetPassword`). If `RESEND_API_KEY` is unset, reset links are logged to stdout as JSON.

- **Environment variables** (`.env` / `.env.production`):
  - `RESEND_API_KEY`: Resend API key (`re_...`).
  - `RESEND_FROM_EMAIL`: Sender address (defaults to `Strtchy <strtchy@kolibrika.com>`).
  - `BETTER_AUTH_URL`: Must match the public URL (`https://strtchy.zamoradelatorre.com`) so reset links resolve correctly.
- **Cloudflare (Free Plan) + Resend setup**:
  1. **Verify `kolibrika.com` in Resend**: Add the **DKIM** (`TXT`) and **SPF** (`TXT` + `MX` on Resend's bounce subdomain, e.g. `send.kolibrika.com`) records in Cloudflare DNS with proxy disabled (`DNS only`).
  2. **DMARC (recommended)**: Add a `_dmarc.kolibrika.com` `TXT` record (e.g. `v=DMARC1; p=none;`) to improve deliverability to Gmail/Outlook.
  3. **Inbound replies (optional)**: Sending via Resend does not require a mailbox. If you want to receive replies sent to `strtchy@kolibrika.com`, enable **Cloudflare Email Routing** (free) and forward `strtchy@kolibrika.com` to your personal inbox—its root `MX` records do not conflict with Resend's `send` subdomain.

---

## Immediate Post-Launch Roadmap

Ordered by priority after initial production launch:

1. **Email Verification + Google OAuth**
   - Add `sendVerificationEmail` via Resend and enable `requireEmailVerification` in `src/lib/auth.ts` (password reset via Resend is already implemented).
   - Add **Google OAuth** provider in BetterAuth for frictionless sign-up/login.
2. **Cookieless Analytics + Observability** *(Implemented in codebase — set `PUBLIC_SENTRY_DSN` and `PUBLIC_UMAMI_WEBSITE_ID` in `.env.production` to activate in production)*.
3. **Hevy-Style Freemium Monetization**
   - Keep core stretching routines, practice player, and basic tracking free.
   - Introduce a Pro tier for unlimited custom routines/movements, full history/analytics, and API/MCP access.

---

## Long-Term Architecture Evolution

- **Multi-App / Higher-RAM Scale-Up**: Move Docker Compose + Litestream + Cloudflare Tunnel to **Hetzner Cloud `CX22`** (2 vCPU, 4 GB RAM, ~\$4.50/mo) with **Dokploy** when running multiple apps or needing more RAM, or resize the GCP VM in-place.
- **Phase 2 (Decoupled Backend & Cloud Run)**: Triggered before mobile store launch — migrate SQLite (`better-sqlite3`) to managed PostgreSQL (Supabase, Neon, or GCP Cloud SQL) and move the container to stateless **GCP Cloud Run**.
- **Phase 3 (Mobile App via Capacitor)**: Package the SvelteKit app with Capacitor for **Google Play Store** distribution, using bearer token auth against `/api/*` and native hardware APIs (haptics, background audio, local notifications).
