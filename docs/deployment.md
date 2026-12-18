# Deployment & Operations Runbook

Production infrastructure, CI/CD pipeline, secrets management, backups, and day-to-day operations for **Strtchy** (`https://strtchy.kolibrika.com`).

For current launch status and multi-phase scaling plans, see [`docs/status-and-roadmap.md`](status-and-roadmap.md).

---

## Phase 1 Infrastructure Overview (~$0/mo)

- **Compute**: GCP Compute Engine `e2-micro` (1 GB RAM, 2 GB swapfile with `vm.swappiness=10`) in `us-east1-b` (GCP project `zdlt-strtchy`, instance `strtchy-free`).
- **Storage & IP**: `30 GB pd-standard` boot disk + ephemeral IPv4 (Always Free tier).
- **Container Registry & CI/CD**: Pushing to `main` triggers [`.github/workflows/docker-ghcr.yml`](../.github/workflows/docker-ghcr.yml) to build the production image on GitHub Actions and push public `ghcr.io/cazdlt/strtchy:latest` (never build inside the 1 GB VM).
- **Ingress & TLS**: **Cloudflare Tunnel** (`cloudflared` sidecar via Compose `--profile tunnel`) connects outbound to Cloudflare and routes `https://strtchy.kolibrika.com` → `http://strtchy:4173`. Zero public inbound ports (`80`, `443`, `3000`) are exposed.
- **Persistent Volumes** (`docker-compose.yml`):
  - `./data:/app/data` — SQLite database (`/app/data/prod/local.db`)
  - `./uploads:/app/static/uploads` — user-uploaded movement illustrations
- **Healthcheck**: `GET /api/health` executes `SELECT 1` via Drizzle and returns `200 { status: "ok", db: "connected", dbLatencyMs, uptimeSeconds, memoryMb, timestamp }` (or `503`).

---

## CI/CD & Remote Operations

### 1. Monitor GitHub Actions Build

```bash
gh run list --limit 3
gh run watch <run-id> --exit-status
```

### 2. Manage & Deploy the GCP VM

All VM operations run over Google Cloud IAP SSH (`35.235.240.0/20`) via [`scripts/gcp/remote.sh`](../scripts/gcp/remote.sh):

```bash
./scripts/gcp/remote.sh deploy                  # git pull --ff-only && ./scripts/docker/deploy.sh
./scripts/gcp/remote.sh restart                 # Recreate strtchy container (preserves active profiles) + healthcheck
./scripts/gcp/remote.sh status                  # Container status and /api/health check
./scripts/gcp/remote.sh logs                    # Tail container logs
./scripts/gcp/remote.sh env list                # List keys in VM .env.production
./scripts/gcp/remote.sh env set KEY=VALUE ...   # Update .env.production keys
./scripts/gcp/remote.sh env unset KEY ...       # Remove keys from .env.production
./scripts/gcp/remote.sh ssh                     # Open interactive IAP SSH shell
```

> **macOS tip**: `remote.sh` sets `CLOUDSDK_PYTHON_SITEPACKAGES=1` for faster IAP tunnel uploads (pair with `brew install numpy`).

### 3. Provisioning a Fresh VM

One-shot reproducible setup (2 GB swap, `unattended-upgrades`, UFW restricted to IAP SSH, Docker + Compose):

```bash
PROJECT_ID=zdlt-strtchy ./scripts/gcp/provision-vm.sh
```

Then SSH in, create `.env.production` (`chmod 600`), and initialize the database with seed data:

```bash
./scripts/docker/deploy.sh --seed
```

### 4. Promote or Demote an Admin User

Use `scripts/db/set-admin.ts` (uses `better-sqlite3` directly so it runs inside the production container):

```bash
# Local dev
npx tsx scripts/db/set-admin.ts you@example.com admin

# Production VM (inside SSH session)
docker compose --env-file .env.production exec -T -e DATABASE_URL=/app/data/prod/local.db strtchy npx tsx scripts/db/set-admin.ts you@example.com admin
```

---

## Environment Variables & Secrets

All Compose services (`strtchy`, `cloudflared`, `litestream`) read directly from `.env.production` on the VM (`chmod 600`, gitignored). See [`.env.example`](../.env.example) for the complete template.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | App | SQLite path (`./data/dev/local.db` locally, `/app/data/prod/local.db` in Docker). |
| `BETTER_AUTH_URL` | App | Public origin (`https://strtchy.kolibrika.com`) for callbacks, cookies, and reset links. |
| `BETTER_AUTH_SECRET` | App | **Required in production** (throws on startup if missing). Generate with `openssl rand -base64 32`. |
| `RESEND_API_KEY` | App | Resend API key (`re_...`) for password reset and feedback notification emails. Unset logs reset URLs to stdout. |
| `RESEND_FROM_EMAIL` | App | Sender header (defaults to `Strtchy <strtchy@kolibrika.com>`). |
| `FEEDBACK_TO_EMAIL` | App | Optional recipient email for in-app feedback notifications (`POST /api/feedback`). Defaults to `RESEND_FROM_EMAIL`. |
| `GOOGLE_CLIENT_ID` | App | Optional Google OAuth 2.0 Web Client ID (enables "Continue with Google" when paired with `GOOGLE_CLIENT_SECRET`; callback: `https://strtchy.kolibrika.com/api/auth/callback/google`). |
| `GOOGLE_CLIENT_SECRET` | App | Optional Google OAuth 2.0 Client Secret. |
| `TUNNEL_TOKEN` | `cloudflared` | Cloudflare Tunnel token. When set, `deploy.sh` auto-enables `--profile tunnel`. |
| `LITESTREAM_B2_BUCKET` | `litestream` | Backblaze B2 bucket name. When set, `deploy.sh` auto-enables `--profile backup`. |
| `LITESTREAM_B2_ENDPOINT` | `litestream` | B2 S3-compatible endpoint (e.g. `https://s3.us-west-004.backblazeb2.com`). |
| `LITESTREAM_B2_ACCESS_KEY_ID` | `litestream` | B2 Application Key ID (restricted to bucket). |
| `LITESTREAM_B2_SECRET_ACCESS_KEY` | `litestream` | B2 Application Key secret. |
| `PUBLIC_SENTRY_DSN` | App (client/server) | Sentry DSN (empty disables Sentry). |
| `PUBLIC_SENTRY_ENVIRONMENT` | App | `development` locally, `production` on VM. |
| `PUBLIC_SENTRY_TRACES_SAMPLE_RATE` | App | `1.0` locally, `0.1` in production (free plan quota). |
| `PUBLIC_UMAMI_WEBSITE_ID` | App (client) | Umami Website ID (empty disables analytics). |
| `PUBLIC_UMAMI_SRC` | App (client) | Optional Umami script URL (defaults to `https://cloud.umami.is/script.js`). |
| `SENTRY_AUTH_TOKEN` | GitHub Actions secret | Mounted via BuildKit `--mount=type=secret,id=sentry_auth_token` during CI builds for source maps (never stored on VM). |
| `SENTRY_ORG` / `SENTRY_PROJECT` | Docker `build-arg` | `kolibrika` / `strtchy` passed by `.github/workflows/docker-ghcr.yml`. |

> Secrets are kept in `.env.production` during Phase 1 to avoid GCP IAM coupling so the stack can migrate cleanly to Hetzner/Dokploy if needed. Phase 2 (Cloud Run) moves secrets to GCP Secret Manager.

---

## Continuous SQLite Backups (Backblaze B2 + Litestream)

`docker-compose.yml` runs a `litestream/litestream:0.3` sidecar (`profiles: ["backup"]`) using [`litestream.yml`](../litestream.yml) to continuously replicate SQLite WAL frames to a private Backblaze B2 bucket.

- **Activation**: Set the four `LITESTREAM_B2_*` variables in `.env.production` and run `./scripts/gcp/remote.sh deploy` (or `restart`). `deploy.sh` detects `LITESTREAM_B2_BUCKET` and enables `--profile backup` automatically.
- **Manual SQL snapshot (local or VM)**: `npm run db:backup` exports to `./backups/local_<timestamp>.sql`.
- **Restore on a fresh host** (before starting the `strtchy` container):
  ```bash
  litestream restore -config /etc/litestream.yml -o /app/data/prod/local.db "s3://$LITESTREAM_B2_BUCKET/strtchy/local.db"
  ```
- **Non-destructive restore drill on live VM** (last verified `2026-12-13 UTC` with `PRAGMA integrity_check = ok`):
  ```bash
  docker exec strtchy-litestream litestream restore -config /etc/litestream.yml -o /tmp/strtchy-restore-drill.db /app/data/prod/local.db
  docker cp strtchy-litestream:/tmp/strtchy-restore-drill.db /tmp/strtchy-restore-drill.db
  docker exec strtchy-litestream rm -f /tmp/strtchy-restore-drill.db
  python3 -c 'import sqlite3; c=sqlite3.connect("/tmp/strtchy-restore-drill.db"); print(c.execute("PRAGMA integrity_check;").fetchall())'
  rm -f /tmp/strtchy-restore-drill.db
  ```

---

## Transactional Email (Resend + Cloudflare DNS)

Password reset emails are sent via Resend in [`src/lib/auth.ts`](../src/lib/auth.ts):

1. Verify `kolibrika.com` in Resend by adding the required **DKIM** (`TXT`) and **SPF** (`TXT` + `MX` on `send.kolibrika.com`) records in Cloudflare DNS with proxy disabled (`DNS only`).
2. Add a `_dmarc.kolibrika.com` `TXT` record (e.g. `v=DMARC1; p=none;`) for deliverability.
3. Optional inbound mail: Cloudflare Email Routing (free) can forward `strtchy@kolibrika.com` to a personal inbox without conflicting with Resend's `send` subdomain.

---

## Security Baseline (Implemented on VM)

- **Zero public inbound ports**: `strtchy` binds to `127.0.0.1:4173`; all public traffic enters via Cloudflare Tunnel.
- **IAP-only SSH**: GCP firewall (`allow-strtchy-iap-ssh`) + UFW restrict `tcp:22` to `35.235.240.0/20`.
- **Automatic OS patching**: `unattended-upgrades` enabled by `provision-vm.sh`.
- **Secret file permissions**: `deploy.sh` enforces `chmod 600` on `.env.production` and validates `BETTER_AUTH_SECRET` before starting containers.
