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
"$SKILL/scripts/build.sh" "$DP" wish-lilies/page.tsx "$ROOT/site" "Lilies" \
  "A short illustrated get-well note set like a page from a botanical book, in which a wish writes itself in a few letters at a time and a bunch of double-flowered white lilies flushed pink at the heart grows on cream paper from the L-system rules printed under it. Graphite stems and watercolour flowers, with the lily's name and what it means. A digital flower card for someone resting in hospital." \
  "$ROOT/lilies/extra.css" "$ROOT/lilies/footer.html"
rm -rf "$DP/wish-lilies"
