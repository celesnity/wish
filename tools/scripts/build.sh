#!/bin/bash
# Build a Digital Plant page to static files.
#   build.sh <digital-plants checkout> <entry .tsx inside it> <out dir> <title> <search text> [extra.css] [footer.html]
# The entry's default export is the page. Output: index.html, main.js, styles.css and the
# compiled modules it imports, ready to serve or to publish as an artifact.
set -euo pipefail
REPO=$(cd "$1" && pwd); ENTRY=$2; OUT=$3; TITLE=$4; SEARCH=$5; CSS=${6:-}; FOOT=${7:-}
HERE=$(cd "$(dirname "$0")" && pwd)
TMP=$(mktemp -d)
cat > "$TMP/tsconfig.json" <<JSON
{ "compilerOptions": { "target": "ES2022", "module": "ESNext", "moduleResolution": "Bundler",
  "jsx": "react-jsx", "strict": false, "skipLibCheck": true, "noEmitOnError": false,
  "rootDir": "$REPO", "outDir": "$TMP/out", "baseUrl": "$REPO", "paths": {"@/*": ["./*"]}, "types": [] },
  "files": ["$REPO/$ENTRY"] }
JSON
"$REPO/node_modules/.bin/tsc" -p "$TMP/tsconfig.json" || true   # type errors do not stop the emit
mkdir -p "$OUT"; find "$OUT" -mindepth 1 -delete; cp -R "$TMP/out/." "$OUT/"
node "$HERE/fix-imports.mjs" "$OUT"
cp "$REPO/app/globals.css" "$OUT/styles.css"
JS=${ENTRY%.tsx}.js
cat > "$OUT/main.js" <<JS
import { jsx } from "react/jsx-runtime";
import { createRoot } from "react-dom/client";
import Page from "./$JS";
createRoot(document.getElementById("root")).render(jsx(Page, {}));
JS
python3 - "$HERE/../assets/index.html" "$OUT/index.html" "$TITLE" "$SEARCH" "$CSS" "$FOOT" <<'PY'
import sys, html
src, dst, title, search, css, foot = sys.argv[1:]
s = open(src).read()
s = s.replace("__TITLE__", html.escape(title)).replace("__SEARCH__", html.escape(search))
s = s.replace("__EXTRA_CSS__", open(css).read() if css else "")
s = s.replace("__FOOTER__", open(foot).read() if foot else "")
open(dst, "w").write(s)
PY
rm -rf "$TMP"
echo "built $OUT"; find "$OUT" -type f | sed "s#^$OUT/##" | sort
