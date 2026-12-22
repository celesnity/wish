#!/bin/bash
# Build the lily wish into site/.
#   ./build.sh [path/to/digital-plants]
# The page is written against the book's own components, so it is compiled inside a checkout of
# Binh Pham's repository. Without an argument it uses the copy vendored in the skill
# (.claude/skills/digital-plant/digital-plants), installing its dependencies the first time.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")" && pwd)
SKILL="$ROOT/.claude/skills/digital-plant"
DP=$(cd "${1:-$SKILL/digital-plants}" && pwd)
[ -x "$DP/node_modules/.bin/tsc" ] || (cd "$DP" && npm ci --no-audit --no-fund)
rm -rf "$DP/wish-lilies"; cp -R "$ROOT/lilies" "$DP/wish-lilies"
# The build empties site/ first. The gallery's contact details exist only there, so carry them over.
PRIVATE="$ROOT/site/wish-gallery/contacts.json"; KEEP=$(mktemp)
trap 'if [ -s "$KEEP" ]; then mkdir -p "$(dirname "$PRIVATE")"; cp "$KEEP" "$PRIVATE"; fi; rm -f "$KEEP"' EXIT
[ ! -f "$PRIVATE" ] || cp "$PRIVATE" "$KEEP"
"$SKILL/scripts/build.sh" "$DP" wish-lilies/page.tsx "$ROOT/site" "A little garden, just for you" \
  "A personal get-well letter with double white lilies, Christmas wishes and warm hopes for the New Year." \
  "$ROOT/lilies/extra.css"
rm -rf "$DP/wish-lilies"
"$ROOT/vendor-react.sh" "$DP"
python3 "$ROOT/anhNamTran/build.py"
python3 "$ROOT/pages/build.py"
python3 "$ROOT/birthday/build.py"
