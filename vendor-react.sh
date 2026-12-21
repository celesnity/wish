#!/bin/bash
# Bundle React into site/vendor/ and point site/index.html at it, so the pages need no CDN.
#   ./vendor-react.sh <digital-plants checkout>
# Uses the React already installed in that checkout (the version the page is built against),
# so it matches the version in the import map. esbuild comes from npm the first time.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")" && pwd)
NM=$(cd "$1" && pwd)/node_modules
OUT="$ROOT/site/vendor"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

# One bundle holds React, its JSX runtime and react-dom, so there is a single copy of React.
cat > "$TMP/all.js" <<'JS'
import R from "react"; import J from "react/jsx-runtime"; import D from "react-dom/client";
export { R, J, D };
JS
(cd "$TMP" && NODE_PATH="$NM" npx --yes esbuild@0.25.12 all.js --bundle --format=esm --minify \
  --define:process.env.NODE_ENV='"production"' --outfile="$OUT/react-all.js" --log-level=warning)

# Small modules with the named exports each import-map entry needs, read from the installed packages.
NODE_PATH="$NM" node - "$OUT" <<'JS'
const fs = require("fs"), out = process.argv[2];
const ok = k => /^[A-Za-z_$][\w$]*$/.test(k) && k !== "default";
const shim = (letter, mod, def) => {
  const keys = Object.keys(require(mod)).filter(ok);
  return `import { ${letter} } from "./react-all.js";\n` + (def ? `export default ${letter};\n` : "") +
    `export const { ${keys.join(", ")} } = ${letter};\n`;
};
fs.writeFileSync(`${out}/react.js`, shim("R", "react", true));
fs.writeFileSync(`${out}/react-jsx-runtime.js`, shim("J", "react/jsx-runtime", false));
fs.writeFileSync(`${out}/react-dom-client.js`, shim("D", "react-dom/client", false));
JS

python3 - "$ROOT/site/index.html" <<'PY'
import re, sys
p = sys.argv[1]; s = open(p).read()
for url, local in [
    (r'https://cdn\.jsdelivr\.net/npm/react@[\d.]+/jsx-runtime/\+esm', './vendor/react-jsx-runtime.js'),
    (r'https://cdn\.jsdelivr\.net/npm/react-dom@[\d.]+/client/\+esm', './vendor/react-dom-client.js'),
    (r'https://cdn\.jsdelivr\.net/npm/react@[\d.]+/\+esm', './vendor/react.js'),
]:
    s, n = re.subn(url, local, s)
    assert n == 1, url
open(p, 'w').write(s)
PY
echo "vendored React into site/vendor"
