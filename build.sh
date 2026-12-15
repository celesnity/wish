#!/bin/bash
# Build the lily wish into site/.
#   ./build.sh /path/to/digital-plants      (a checkout of github.com/pham-tuan-binh/digital-plants with `npm ci` run)
# The page is written against the book's own components, so it is compiled inside that checkout.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")" && pwd)
DP=$(cd "${1:?give the path to a digital-plants checkout}" && pwd)
rm -rf "$DP/wish-lilies"; cp -R "$ROOT/lilies" "$DP/wish-lilies"
"$ROOT/tools/scripts/build.sh" "$DP" wish-lilies/page.tsx "$ROOT/site" "Lilies" \
  "A short illustrated get-well note set like a page from a botanical book, in which a wish writes itself in a few letters at a time and a bunch of vivid pink lilies with green buds grows on cream paper from the L-system rules printed under it. Graphite stems and watercolour flowers, with the lily's name and what it means. A digital flower card for someone resting in hospital." \
  "$ROOT/lilies/extra.css" "$ROOT/lilies/footer.html"
rm -rf "$DP/wish-lilies"
