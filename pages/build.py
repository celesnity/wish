"""Write one personal page per person in data/pages-v5.json, at site/<slug>/index.html.

Each page reuses the built letter page (site/index.html, its code and its lily drawing)
and carries only its own text, as JSON in <script id="wish-card">. Closings and captions
live once, here and in the data file, so a change to the sign-off is one edit.
"""
import html, json, re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
site = root / 'site'
data = json.loads((root / 'data' / 'pages-v5.json').read_text())
# Forms of address settled since the sheet: slug -> anh | chị | thầy | cô.
address = {k: v['form'] for k, v in json.loads((root / 'data' / 'address.json').read_text()).items()
           if not k.startswith('_')}
BODY_FOR = {'anh': 2, 'chị': 1}  # shared bodies already written for one form

LANG = {'Tiếng Việt': 'vi', 'English': 'en'}
CAPTION = {
    'vi': 'Hoa ly kép trắng, ửng hồng nơi nhụy.',
    'en': 'Double white lilies, flushed pink at the heart.',
}
RESERVED = {'components', 'lib', 'wish-lilies', 'anhNamTran'}

base = (site / 'index.html').read_text()


def paras(text):
    return [p.strip() for p in text.split('\n\n') if p.strip()]


def settle(p, form):
    """Write one form of address in place of the sheet's anh/chị or thầy/cô."""
    pair = 'thầy/cô' if form in ('thầy', 'cô') else 'anh/chị'
    swap = lambda t: t.replace(pair, form).replace(pair.capitalize(), form.capitalize())
    p = {**p, **{k: swap(p[k]) for k in ('title', 'subtitle', 'opening')}, 'check': ''}
    if form in BODY_FOR:
        p['body_text'] = data['shared_bodies'][BODY_FOR[form]]
    else:
        p['body_text'] = swap(data['shared_bodies'][p['body']])
    assert pair not in ' '.join([p['title'], p['subtitle'], p['opening'], p['body_text']]), p['slug']
    return p


seen, flagged = set(), []
for p in data['people']:
    if p['slug'] in address:
        p = settle(p, address[p['slug']])
    if p['check']:
        flagged.append(p['slug'])
    slug, lang = p['slug'], LANG[p['lang']]
    assert re.fullmatch(r'[A-Za-z0-9-]+', slug) and slug not in RESERVED and slug not in seen, slug
    seen.add(slug)
    card = {
        'lang': lang,
        'title': p['title'],
        'subtitle': p['subtitle'],
        'paragraphs': paras(p['opening']) + paras(p.get('body_text') or data['shared_bodies'][p['body']]),
        'closing': [l.strip() for l in data['closings'][p['closing']].split('\n') if l.strip()],
        'caption': CAPTION[lang],
    }
    blob = json.dumps(card, ensure_ascii=False).replace('</', '<\\/')
    s = base
    s = s.replace('<html lang="en">', f'<html lang="{lang}" data-bouquet="{slug}">')
    s = re.sub(r'<title>.*?</title>', f'<title>{html.escape(p["title"])}</title>', s)
    s = re.sub(r'<meta name="claude:search" content=".*?">',
               f'<meta name="claude:search" content="{html.escape(p["subtitle"])}">', s)
    s = s.replace('href="styles.css"', 'href="../styles.css"').replace('src="main.js"', 'src="../main.js"').replace('"./vendor/', '"../vendor/')
    s = s.replace('<div id="root"></div>',
                  f'<script id="wish-card" type="application/json">{blob}</script>\n<div id="root"></div>')
    out = site / slug
    out.mkdir(exist_ok=True)
    (out / 'index.html').write_text(s)

assert set(address) <= seen, set(address) - seen
print(f'built {len(seen)} personal pages; {len(flagged)} still to check:')
print(' '.join(flagged))


# The gallery: every card on one page, at /wish-gallery, for the team to review them.
GALLERY = 'wish-gallery'
assert GALLERY not in seen and GALLERY not in RESERVED
groups = [('vi', 'Tiếng Việt'), ('en', 'English')]
people = []
for p in data['people']:
    if p['slug'] in address:
        p = settle(p, address[p['slug']])
    people.append(p)


def row(p):
    lang = LANG[p['lang']]
    note = (f'<span class="g-check">{html.escape(p["check"])}</span>' if p['check'] else '')
    return (f'<li data-q="{html.escape((p["name"] + " " + p["org"] + " " + p["slug"]).lower())}">'
            f'<a href="../{p["slug"]}/" lang="{lang}">{html.escape(p["name"])}</a>'
            f'<span class="g-org">{html.escape(p["org"])}</span>{note}</li>')


sections = []
for lang, label in groups:
    rows = [row(p) for p in people if LANG[p['lang']] == lang]
    sections.append(f'<section><h2>{label} <span class="g-n">{len(rows)}</span></h2>\n<ol>\n'
                    + '\n'.join(rows) + '\n</ol></section>')
to_check = sum(1 for p in people if p['check'])

page = f'''<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Wish gallery</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&display=swap">
<link rel="stylesheet" href="../styles.css">
<style>
  body {{ --font-body: "EB Garamond"; }}
  main {{ max-width: 46rem; margin: 0 auto; padding: 12vh 2rem 10vh; }}
  header {{ text-align: center; margin-bottom: 2.5rem; }}
  h1 {{ margin: 0; font-size: 1.5rem; font-weight: 400; }}
  .g-sub {{ margin: 0.5rem 0 0; font-style: italic; font-size: 0.95rem; color: var(--faint); }}
  .g-find {{ display: block; width: 100%; box-sizing: border-box; margin: 1.6rem 0 0; padding: 0.55rem 0.8rem;
    font: inherit; color: var(--ink); background: transparent; border: 0; border-bottom: 1px solid var(--rule); outline: none; }}
  .g-find:focus {{ border-bottom-color: var(--ink); }}
  section {{ margin-top: 2.4rem; }}
  h2 {{ margin: 0 0 0.6rem; font-size: 1.05rem; font-weight: 400; letter-spacing: 0.08em; text-transform: uppercase;
    border-bottom: 1px solid var(--hair); padding-bottom: 0.4rem; }}
  .g-n {{ color: var(--faint); letter-spacing: 0; }}
  ol {{ list-style: none; margin: 0; padding: 0; }}
  li {{ display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 0.2rem 1.2rem;
    padding: 0.5rem 0; border-bottom: 1px solid var(--hair); }}
  li a {{ color: var(--ink); text-decoration: none; }}
  li a:hover {{ text-decoration: underline; text-underline-offset: 0.18em; }}
  .g-org {{ color: var(--faint); font-size: 0.95rem; }}
  .g-check {{ grid-column: 1 / -1; font-size: 0.85rem; font-style: italic; color: #a0522d; }}
  .g-none {{ display: none; margin-top: 2rem; text-align: center; font-style: italic; color: var(--faint); }}
  @media (max-width: 540px) {{ li {{ grid-template-columns: 1fr; }} }}
</style>
</head>
<body>
<main>
<header>
  <h1>Wish gallery</h1>
  <p class="g-sub">{len(people)} cards: {sum(1 for p in people if LANG[p['lang']] == 'vi')} in Vietnamese, {sum(1 for p in people if LANG[p['lang']] == 'en')} in English. {to_check} still need anh/chị or thầy/cô chosen.</p>
  <input class="g-find" type="search" placeholder="Find a name or organisation" aria-label="Find a name or organisation">
</header>
{chr(10).join(sections)}
<p class="g-none">No card matches.</p>
</main>
<script>
  const find = document.querySelector('.g-find'), none = document.querySelector('.g-none');
  const fold = s => s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
  const rows = [...document.querySelectorAll('li')].map(li => [li, fold(li.dataset.q)]);
  find.addEventListener('input', () => {{
    const q = fold(find.value.trim()); let shown = 0;
    for (const [li, text] of rows) {{ const on = text.includes(q); li.hidden = !on; shown += on; }}
    document.querySelectorAll('section').forEach(s => s.hidden = !s.querySelector('li:not([hidden])'));
    none.style.display = shown ? 'none' : 'block';
  }});
</script>
</body>
</html>
'''
(site / GALLERY).mkdir(exist_ok=True)
(site / GALLERY / 'index.html').write_text(page)
print(f'built /{GALLERY}/ listing {len(people)} cards')
