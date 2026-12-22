#!/bin/bash
# Build Thành Duy's birthday page into site/thanh-duy/, leaving the rest of site/ alone.
#   birthday/build.sh [path/to/digital-plants]
# It shares the engine, styles and React already in site/, so build.sh must have run once.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SKILL="$ROOT/.claude/skills/digital-plant"
DP=$(cd "${1:-$SKILL/digital-plants}" && pwd)
[ -x "$DP/node_modules/.bin/tsc" ] || (cd "$DP" && npm ci --no-audit --no-fund)
TMP=$(mktemp -d); trap 'rm -rf "$TMP" "$DP/birthday" "$DP/wish-lilies"' EXIT
rm -rf "$DP/birthday" "$DP/wish-lilies"
cp -R "$ROOT/birthday" "$DP/birthday"; cp -R "$ROOT/lilies" "$DP/wish-lilies"
"$SKILL/scripts/build.sh" "$DP" birthday/page.tsx "$TMP/out" "Birthday" "Birthday" >/dev/null
rm -rf "$ROOT/site/birthday"; cp -R "$TMP/out/birthday" "$ROOT/site/birthday"
python3 - "$ROOT" <<'PY'
import html, re, sys
from pathlib import Path
root = Path(sys.argv[1]); site = root / 'site'
letter = (root / 'birthday/letter.ts').read_text()
title, rubric = (html.escape(re.search(rf'{k}: "(.*?)"', letter).group(1)) for k in ('title', 'rubric'))
s = (site / 'index.html').read_text()
for a, b in [
    ('<html lang="en">', '<html lang="vi">'),
    ('href="styles.css"', 'href="../styles.css"'),
    ('"./vendor/', '"../vendor/'),
    ('</style>', (root / 'birthday/extra.css').read_text() + '</style>'),
    ('<meta name="viewport"', '<meta name="robots" content="noindex, nofollow">\n<meta name="viewport"'),
]:
    assert a in s, a
    s = s.replace(a, b)
s = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', s)
s = re.sub(r'(<meta name="claude:search" content=").*?"', lambda m: m[1] + rubric + '"', s)
out = site / 'thanh-duy'; out.mkdir(exist_ok=True)
(out / 'index.html').write_text(s)
(out / 'main.js').write_text('''import { jsx } from "react/jsx-runtime";
import { createRoot } from "react-dom/client";
import Page from "../birthday/page.js";
createRoot(document.getElementById("root")).render(jsx(Page, {}));
''')
PY
echo "built site/thanh-duy"
