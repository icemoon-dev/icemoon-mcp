#!/usr/bin/env bash
# Pack the Icemoon MCP bundle (.mcpb).
#
# The bundle carries the launcher only — the MCP server itself ships inside
# AutomationStudio.app. `bin/icemoon-mcp.mjs` is the single source of truth for
# the launcher and is copied in at pack time, so there is no second copy to
# keep in sync.
#
# Usage:  mcpb/build.sh          → dist/icemoon-mcp.mcpb
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$PWD"
STAGE="$ROOT/mcpb/.stage"
DIST="$ROOT/dist"

rm -rf "$STAGE"
mkdir -p "$STAGE/server" "$DIST"

cp "$ROOT/mcpb/manifest.json" "$STAGE/manifest.json"
cp "$ROOT/mcpb/icon.png"      "$STAGE/icon.png"
cp "$ROOT/bin/icemoon-mcp.mjs" "$STAGE/server/index.mjs"
cp "$ROOT/README.md"          "$STAGE/README.md"
cp "$ROOT/LICENSE"            "$STAGE/LICENSE"

# The manifest version must track the package version — the two are shipped
# together and a mismatch is what makes an update look like a downgrade.
PKG_VER=$(node -p "require('$ROOT/package.json').version")
MAN_VER=$(node -p "require('$STAGE/manifest.json').version")
if [ "$PKG_VER" != "$MAN_VER" ]; then
  echo "version mismatch: package.json $PKG_VER vs manifest.json $MAN_VER" >&2
  exit 1
fi

npx --yes @anthropic-ai/mcpb validate "$STAGE/manifest.json"
npx --yes @anthropic-ai/mcpb pack "$STAGE" "$DIST/icemoon-mcp.mcpb"

rm -rf "$STAGE"
echo "built: $DIST/icemoon-mcp.mcpb"
