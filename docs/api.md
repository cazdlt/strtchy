# Strtchy REST API & MCP Reference

HTTP API and Model Context Protocol (MCP) reference for managing movements, routines, and practice sessions in **Strtchy**.

## Base URLs

```text
http://localhost:5173             # Local development
https://strtchy.kolibrika.com     # Production
```

---

## Authentication

All resource endpoints (`/api/movements`, `/api/routines`, `/api/practices`) require authentication via either:

1. **API Key** (recommended for scripts, integrations, and MCP clients):
   ```http
   Authorization: Bearer strtchy_<32_chars>
   ```
2. **Browser Session Cookie** (used automatically by the web app).

### Managing API Keys

Generate or rotate your API key in the web app at **`/profile`** (one active key per user). Keys use the `strtchy_` prefix and are shown once upon creation.

### Ownership & Multi-Tenancy

- `GET` endpoints return built-in seed data (`isCustom: false`) plus records owned by the authenticated user.
- `PATCH` and `DELETE` endpoints verify ownership and return `403 Forbidden` if you attempt to modify built-in records or another user's data.

### Rate Limits

Enforced in `src/hooks.server.ts`:
- Auth `POST` routes: **15 requests / minute** per IP + path.
- `/api/*`: **60 requests / minute** per IP.

---

## Endpoint Summary

| Endpoint | Methods | Auth | Description |
| --- | --- | --- | --- |
| `/api/health` | `GET` | Public | DB connectivity, latency, uptime, memory |
| `/api/movements` | `GET`, `POST` | Required | List or create movements |
| `/api/movements/[id]` | `GET`, `PATCH`, `DELETE` | Required | Get, update, or delete a movement |
| `/api/routines` | `GET`, `POST` | Required | List or create routines |
| `/api/routines/[id]` | `GET`, `PATCH`, `DELETE` | Required | Get, update (including `movementsData`), or delete a routine |
| `/api/practices` | `GET`, `POST` | Required | List or log practice sessions |
| `/api/practices/[id]` | `GET`, `PATCH`, `DELETE` | Required | Get, update, or delete a practice session |
| `/api/practices/stats` | `GET` | Required | Aggregated practice analytics (`?range=30d&tz=UTC`) |
| `/api/mcp` | `GET`, `POST`, `DELETE`, `OPTIONS` | Optional for reads, required for writes | Streamable HTTP MCP server (JSON-RPC 2.0) |

---

## Response Conventions

**Success:**
```json
{ "success": true, "<resource>": { ... } }
```

**Error:**
```json
{ "success": false, "error": "Error message" }
```

**Validation Error (`400`):**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [{ "field": "name", "message": "Name is required" }]
}
```

**Status Codes:** `200` OK · `201` Created · `400` Validation/Bad Request · `401` Unauthorized · `403` Forbidden · `404` Not Found · `409` Conflict (duplicate name) · `429` Rate Limited · `500` Internal Error · `503` Unhealthy (`/api/health`).

---

## Healthcheck

### `GET /api/health`

Public endpoint used by Docker and external uptime monitors.

```json
{
  "status": "ok",
  "db": "connected",
  "dbLatencyMs": 1,
  "uptimeSeconds": 12345,
  "memoryMb": 64,
  "timestamp": "2026-12-12T16:00:00.000Z"
}
```

---

## Movements API

### `GET /api/movements`

Returns built-in movements and the authenticated user's custom movements, ordered by `createdAt` descending.

### `GET /api/movements/{id}`

Returns `{ "success": true, "movement": { ... } }`.

### `POST /api/movements`

Creates a custom movement (`201 Created`).

```json
{
  "name": "Hamstring Stretch",
  "description": "Stretch the back of your thigh",
  "type": "timed",
  "defaultValue": 30,
  "defaultUnit": null,
  "timePerRep": null,
  "isBilateral": true,
  "switchSidesDuration": 5,
  "equipment": ["yoga mat"]
}
```

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `name` | string | Yes | 1–100 chars; unique per user |
| `description` | string | No | Max 500 chars |
| `type` | enum | Yes | `timed`, `reps`, `weighted`, `resistance_band` |
| `defaultValue` | number | Yes | Positive integer |
| `defaultUnit` | enum | No | `lbs`, `kg`, `bodyweight` |
| `timePerRep` | number | No | Seconds per rep (min 1) |
| `isBilateral` | boolean | No | Default `false` |
| `switchSidesDuration` | number | No | Seconds to switch sides (min 0, default `5`) |
| `equipment` | string[] | No | Array or comma-separated string |
| `illustration` | File | No | Multipart upload (JPEG/PNG/WebP, max 5 MB) |

### `PATCH /api/movements/{id}`

Partial update of a user-owned movement.

### `DELETE /api/movements/{id}`

Deletes a user-owned movement.

---

## Routines API

### `GET /api/routines`

Returns built-in routines and the authenticated user's custom routines with `movementsCount`.

### `GET /api/routines/{id}`

Returns the routine with its ordered `movements` array (each entry includes the nested `movement` object).

### `POST /api/routines`

Creates a custom routine (`201 Created`). Accepts `movementsData` as a native JSON array (or JSON-encoded string).

```json
{
  "name": "Morning Flow",
  "description": "Wake up your body",
  "restBetweenMovements": 10,
  "restBetweenSets": 30,
  "autoAdvance": true,
  "audioEnabled": true,
  "keepAwake": true,
  "movementsData": [
    {
      "movementId": "mv_hamstring-stretch",
      "order": 0,
      "target": { "type": "time", "value": 30 },
      "sets": 3,
      "isBilateral": true,
      "switchSidesDuration": 5
    }
  ]
}
```

### `PATCH /api/routines/{id}`

Partial update of a user-owned routine. Supports updating routine metadata and/or replacing `movementsData` in the same request.

### `DELETE /api/routines/{id}`

Deletes a user-owned routine.

---

## Practices API

### `GET /api/practices`

Lists the authenticated user's practice logs with pagination.

**Query Parameters:**
- `limit` (default `20`), `offset` (default `0`)
- `routineId` — filter by routine
- `completedOnly=true` — only completed sessions
- `from`, `to` — ISO date range filters

Returns `{ "success": true, "practices": [...], "pagination": { ... } }`.

### `POST /api/practices`

Logs a practice session with optional per-set `practiceData` entries (`201 Created`).

### `GET /api/practices/{id}`

Returns a single user-owned practice log with its `practiceData` set snapshots.

### `PATCH /api/practices/{id}`

Updates a user-owned practice log (e.g., notes, `completedAt`, `duration`, set data).

### `DELETE /api/practices/{id}`

Deletes a user-owned practice log and cascades its `practiceData`.

### `GET /api/practices/stats`

Returns aggregated practice analytics (`PracticeAnalytics`) for the authenticated user, including streaks, 12-week consistency grid, time-bucketed volume series, period deltas, and top routines/movements.

**Query Parameters:**
- `range` — lookback window: `7d`, `30d` (default), `90d`, or `all`.
- `tz` — optional IANA time zone (e.g. `America/Bogota`; falls back to `strtchy_tz` cookie or `UTC`).

---

## MCP Server (`/api/mcp`)

Strtchy exposes a **Model Context Protocol (MCP)** server over Streamable HTTP (JSON-RPC 2.0) at `/api/mcp` (`src/routes/api/mcp/+server.ts`, `src/lib/mcp/server.ts`).

### MCP Authentication

Pass your API key using any of:
- `Authorization: Bearer strtchy_...`
- `x-api-key: strtchy_...`
- `?apiKey=strtchy_...` query parameter
- Existing browser session cookie

Read-only tools (`list_movements`, `get_movement`, `list_routines`, `get_routine`) work without auth for built-in catalog data; all write and practice tools require an authenticated user.

### Available MCP Tools (16)

| Category | Tools |
| --- | --- |
| **Movements** | `list_movements`, `get_movement`, `create_movement`, `update_movement`, `delete_movement` |
| **Routines** | `list_routines`, `get_routine`, `create_routine`, `update_routine`, `delete_routine` |
| **Practices** | `list_practices`, `get_practice`, `log_practice`, `update_practice`, `delete_practice`, `get_practice_stats` |

### MCP Resources & Prompts

- **Resources**: Strtchy Movements Catalog, Strtchy Routines Catalog, Strtchy Practice Stats Summary.
- **Prompt**: `design-recovery-routine` (`focus`, `durationMinutes`).

### Example: Probe MCP Endpoint

```bash
curl -s https://strtchy.kolibrika.com/api/mcp \
  -H "Authorization: Bearer strtchy_YOUR_API_KEY"
```

---

## Quick cURL Examples

```bash
# List movements
curl -s https://strtchy.kolibrika.com/api/movements \
  -H "Authorization: Bearer strtchy_YOUR_API_KEY"

# Create a movement
curl -s -X POST https://strtchy.kolibrika.com/api/movements \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer strtchy_YOUR_API_KEY" \
  -d '{"name":"Calf Stretch","type":"timed","defaultValue":30,"isBilateral":true}'

# Practice stats (last 30 days)
curl -s "https://strtchy.kolibrika.com/api/practices/stats?range=30d" \
  -H "Authorization: Bearer strtchy_YOUR_API_KEY"
```

For an automated smoke test covering movements, routines, practices, and MCP, see [`scripts/test/api.sh`](../scripts/test/api.sh).
