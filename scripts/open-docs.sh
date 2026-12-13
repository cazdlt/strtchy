#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DOCS_FILE="$SCRIPT_DIR/../docs/index.html"

if [ ! -f "$DOCS_FILE" ]; then
  echo "No se encontró $DOCS_FILE" >&2
  exit 1
fi

if command -v open >/dev/null 2>&1; then
  open "$DOCS_FILE"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$DOCS_FILE"
else
  echo "Abre manualmente: $DOCS_FILE"
fi
