#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

VERSION="$(node -p "require('./manifest.json').version")"
DIST="$ROOT/dist"
FIREFOX_SRC="$DIST/firefox-source"
CHROME_SRC="$DIST/chrome-source"

rm -rf "$DIST"
mkdir -p "$FIREFOX_SRC" "$CHROME_SRC"

cp manifest.json "$FIREFOX_SRC/manifest.json"
cp -R icons "$FIREFOX_SRC/icons"
cp -R src "$FIREFOX_SRC/src"

# Chrome-сборка без Firefox-only блока манифеста.
cp -R "$FIREFOX_SRC/." "$CHROME_SRC/"
node - <<'NODE'
const fs = require('fs');
const file = 'dist/chrome-source/manifest.json';
const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
delete manifest.browser_specific_settings;
fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
NODE

(cd "$CHROME_SRC" && zip -qr "$DIST/lostik-chrome-${VERSION}.zip" .)
(cd "$FIREFOX_SRC" && zip -qr "$DIST/lostik-firefox-${VERSION}-unsigned.xpi" .)

echo "Built version ${VERSION}:"
ls -lh "$DIST"/*.zip
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  echo "version=${VERSION}" >> "$GITHUB_OUTPUT"
fi
