#!/bin/sh
set -eu

CHROME_BIN=${CHROME:-/root/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome}
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
OUT=${1:-"$ROOT/assets/entry.png"}
TMP=${TMPDIR:-/tmp}/agentquest-entry-render.png

"$CHROME_BIN" \
  --headless \
  --no-sandbox \
  --disable-gpu \
  --window-size=1024,1024 \
  --hide-scrollbars \
  --force-device-scale-factor=1 \
  --screenshot="$TMP" \
  "file://$ROOT/renderer/profile.html"

cp "$TMP" "$OUT"
printf 'rendered %s\n' "$OUT"
