#!/usr/bin/env bash
set -euo pipefail

# Manage the production Strtchy VM over Google Cloud IAP SSH.
#
# Defaults match the GCP Always Free VM (override via env vars if needed):
#   PROJECT_ID=zdlt-strtchy
#   ZONE=us-east1-b
#   INSTANCE_NAME=strtchy-free
#
# Usage:
#   ./scripts/gcp/remote.sh deploy
#   ./scripts/gcp/remote.sh seed
#   ./scripts/gcp/remote.sh restart
#   ./scripts/gcp/remote.sh status
#   ./scripts/gcp/remote.sh logs [service] [lines]
#   ./scripts/gcp/remote.sh env list
#   ./scripts/gcp/remote.sh env set KEY=VALUE [KEY2=VALUE2 ...]
#   ./scripts/gcp/remote.sh env unset KEY [KEY2 ...]
#   ./scripts/gcp/remote.sh ssh

PROJECT_ID="${PROJECT_ID:-zdlt-strtchy}"
ZONE="${ZONE:-us-east1-b}"
INSTANCE_NAME="${INSTANCE_NAME:-strtchy-free}"

usage() {
  sed -n '4,20p' "$0" | sed 's/^# \{0,1\}//'
}

# Execute a bash script passed on stdin over IAP SSH with clean locale and site-packages enabled.
gcloud_ssh_script() {
  LC_ALL=C.UTF-8 LANG=C.UTF-8 \
  CLOUDSDK_PYTHON_SITEPACKAGES="${CLOUDSDK_PYTHON_SITEPACKAGES:-1}" \
  gcloud compute ssh "$INSTANCE_NAME" \
    --project="$PROJECT_ID" \
    --zone="$ZONE" \
    --tunnel-through-iap \
    --command="LC_ALL=C.UTF-8 LANG=C.UTF-8 bash -s"
}

remote_compose_preamble() {
  cat <<'EOF'
set -euo pipefail
cd ~/strtchy
ENV_FILE=".env.production"
get_env_val() {
  grep -E "^${1}=" "$ENV_FILE" | tail -n 1 | cut -d '=' -f 2- | tr -d '"\r' | xargs || true
}
PROFILES=()
if [[ -n "$(get_env_val TUNNEL_TOKEN)" ]]; then PROFILES+=(--profile tunnel); fi
if [[ -n "$(get_env_val LITESTREAM_B2_BUCKET)" ]]; then PROFILES+=(--profile backup); fi
COMPOSE_CMD=(docker compose --env-file "$ENV_FILE" "${PROFILES[@]}")
EOF
}

cmd_deploy() {
  gcloud_ssh_script <<'EOF'
set -euo pipefail
cd ~/strtchy
git pull --ff-only
./scripts/docker/deploy.sh
EOF
}

cmd_seed() {
  {
    remote_compose_preamble
    cat <<'EOF'
"${COMPOSE_CMD[@]}" exec -T -e DATABASE_URL=/app/data/prod/local.db strtchy npx tsx scripts/db/seed.ts
EOF
  } | gcloud_ssh_script
}

cmd_restart() {
  {
    remote_compose_preamble
    cat <<'EOF'
"${COMPOSE_CMD[@]}" up -d --force-recreate strtchy
for i in {1..15}; do
  if curl -fsS http://127.0.0.1:4173/api/health >/dev/null 2>&1; then
    echo "OK: $(curl -fsS http://127.0.0.1:4173/api/health)"
    exit 0
  fi
  sleep 2
done
echo "Error: /api/health did not respond in time"
"${COMPOSE_CMD[@]}" logs --tail=30 strtchy
exit 1
EOF
  } | gcloud_ssh_script
}

cmd_status() {
  {
    remote_compose_preamble
    cat <<'EOF'
"${COMPOSE_CMD[@]}" ps
echo ""
echo -n "Health: "
curl -fsS http://127.0.0.1:4173/api/health || echo "UNREACHABLE"
echo ""
EOF
  } | gcloud_ssh_script
}

cmd_logs() {
  local service="${1:-strtchy}"
  local lines="${2:-50}"
  if [[ ! "$service" =~ ^[A-Za-z0-9_-]+$ ]]; then
    echo "Error: invalid service name: $service" >&2
    exit 1
  fi
  if [[ ! "$lines" =~ ^[0-9]+$ ]]; then
    echo "Error: lines must be a number: $lines" >&2
    exit 1
  fi
  {
    remote_compose_preamble
    printf 'SERVICE=%q\nLINES=%q\n' "$service" "$lines"
    cat <<'EOF'
"${COMPOSE_CMD[@]}" logs --tail="$LINES" -f "$SERVICE"
EOF
  } | gcloud_ssh_script
}

cmd_env_list() {
  gcloud_ssh_script <<'EOF'
set -euo pipefail
cd ~/strtchy
if [[ ! -f .env.production ]]; then
  echo "Error: .env.production not found" >&2
  exit 1
fi
while IFS= read -r line; do
  [[ -z "$line" || "$line" =~ ^[[:space:]]*# ]] && continue
  key="${line%%=*}"
  val="${line#*=}"
  if [[ -z "$val" ]]; then
    echo "${key}=<empty>"
  elif [[ "${#val}" -le 8 ]]; then
    echo "${key}=****"
  else
    echo "${key}=${val:0:4}...(${#val} chars)"
  fi
done < .env.production
EOF
}

cmd_env_set() {
  if [[ "$#" -eq 0 ]]; then
    echo "Usage: $0 env set KEY=VALUE [KEY2=VALUE2 ...]" >&2
    exit 1
  fi

  for pair in "$@"; do
    if [[ ! "$pair" =~ ^[A-Za-z_][A-Za-z0-9_]*= ]]; then
      echo "Error: invalid KEY=VALUE format: $pair" >&2
      exit 1
    fi
  done

  {
    cat <<'EOF'
set -euo pipefail
cd ~/strtchy
touch .env.production
chmod 600 .env.production
while IFS= read -r b64; do
  [[ -z "$b64" ]] && continue
  line="$(printf '%s' "$b64" | base64 -d)"
  key="${line%%=*}"
  val="${line#*=}"
  if [[ "$val" =~ [[:space:]\<\>] ]]; then
    escaped="${val//\"/\\\"}"
    entry="${key}=\"${escaped}\""
  else
    entry="${key}=${val}"
  fi
  tmp=$(mktemp)
  ENTRY="$entry" KEY="$key" awk '
    BEGIN { found = 0; k = ENVIRON["KEY"]; e = ENVIRON["ENTRY"] }
    index($0, k "=") == 1 { print e; found = 1; next }
    { print }
    END { if (!found) print e }
  ' .env.production > "$tmp"
  mv "$tmp" .env.production
  chmod 600 .env.production
  echo "Updated $key"
done <<'__ENV_DATA__'
EOF
    for pair in "$@"; do
      printf '%s' "$pair" | base64 | tr -d '\n'
      printf '\n'
    done
    echo '__ENV_DATA__'
  } | gcloud_ssh_script
  echo "Run '$0 restart' to apply changes to the running container."
}

cmd_env_unset() {
  if [[ "$#" -eq 0 ]]; then
    echo "Usage: $0 env unset KEY [KEY2 ...]" >&2
    exit 1
  fi

  for key in "$@"; do
    if [[ ! "$key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
      echo "Error: invalid key name: $key" >&2
      exit 1
    fi
  done

  {
    cat <<'EOF'
set -euo pipefail
cd ~/strtchy
[[ -f .env.production ]] || exit 0
while IFS= read -r b64; do
  [[ -z "$b64" ]] && continue
  key="$(printf '%s' "$b64" | base64 -d)"
  tmp=$(mktemp)
  KEY="$key" awk '
    BEGIN { k = ENVIRON["KEY"] }
    index($0, k "=") == 1 { next }
    { print }
  ' .env.production > "$tmp"
  mv "$tmp" .env.production
  chmod 600 .env.production
  echo "Removed $key (if present)"
done <<'__ENV_DATA__'
EOF
    for key in "$@"; do
      printf '%s' "$key" | base64 | tr -d '\n'
      printf '\n'
    done
    echo '__ENV_DATA__'
  } | gcloud_ssh_script
  echo "Run '$0 restart' to apply changes to the running container."
}

cmd_ssh() {
  LC_ALL=C.UTF-8 LANG=C.UTF-8 \
  CLOUDSDK_PYTHON_SITEPACKAGES="${CLOUDSDK_PYTHON_SITEPACKAGES:-1}" \
  gcloud compute ssh "$INSTANCE_NAME" \
    --project="$PROJECT_ID" \
    --zone="$ZONE" \
    --tunnel-through-iap
}

case "${1:-}" in
  deploy)
    cmd_deploy
    ;;
  seed)
    cmd_seed
    ;;
  restart)
    cmd_restart
    ;;
  status)
    cmd_status
    ;;
  logs)
    shift
    cmd_logs "$@"
    ;;
  env)
    shift
    case "${1:-}" in
      list) cmd_env_list ;;
      set) shift; cmd_env_set "$@" ;;
      unset) shift; cmd_env_unset "$@" ;;
      *)
        echo "Usage: $0 env {list|set KEY=VALUE...|unset KEY...}" >&2
        exit 1
        ;;
    esac
    ;;
  ssh)
    cmd_ssh
    ;;
  -h|--help|help|"")
    usage
    ;;
  *)
    echo "Unknown command: $1" >&2
    usage >&2
    exit 1
    ;;
esac
