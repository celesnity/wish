"""Reuse the original letter and artwork with an independent bouquet."""
from pathlib import Path

site = Path(__file__).resolve().parents[1] / 'site'
out = site / 'anhNamTran'
out.mkdir(exist_ok=True)
html = (site / 'index.html').read_text()
html = html.replace('<html lang="en">', '<html lang="en" data-bouquet="anhNamTran">')
html = html.replace('href="styles.css"', 'href="../styles.css"')
html = html.replace('src="main.js"', 'src="../main.js"').replace('"./vendor/', '"../vendor/')
(out / 'index.html').write_text(html)
