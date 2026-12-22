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
# The forms of address a card may use, each with the sheet's placeholder it replaces.
# data/address.json settles one per slug; any other form stops the build.
FORMS = {'anh': 'anh/chị', 'chị': 'anh/chị', 'bác': 'anh/chị', 'thầy': 'thầy/cô'}
BODY_FOR = {'anh': 2, 'chị': 1}  # shared bodies already written for one form
address = {k: v['form'] for k, v in json.loads((root / 'data' / 'address.json').read_text()).items()
           if not k.startswith('_')}
unknown = {k: f for k, f in address.items() if f not in FORMS}
assert not unknown, f'forms of address must be one of {", ".join(FORMS)}: {unknown}'

LANG = {'Tiếng Việt': 'vi', 'English': 'en'}
CAPTION = {
    'vi': 'Hoa ly kép trắng, ửng hồng nơi nhụy.',
    'en': 'Double white lilies, flushed pink at the heart.',
}
RESERVED = {'components', 'lib', 'wish-lilies', 'anhNamTran', 'thanh-duy'}

base = (site / 'index.html').read_text()


def paras(text):
    return [p.strip() for p in text.split('\n\n') if p.strip()]


def settle(p, form):
    """Write one form of address (anh, chị, bác or thầy) in place of the sheet's placeholder."""
    pair = FORMS[form]
    text = ' '.join([p['title'], p['subtitle'], p['opening'], data['shared_bodies'][p['body']]])
    assert pair in text, f'{p["slug"]}: "{form}" replaces {pair}, which this card does not use'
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
# Phone, email and channel columns come from site/wish-gallery/contacts.json when it is there.
# That file is private and ignored by git. The published gallery has only contacts.locked.json, its
# encrypted copy (pages/lock-contacts.mjs), and shows the columns once the password is typed in.
GALLERY = 'wish-gallery'
assert GALLERY not in seen and GALLERY not in RESERVED
# Cities from the sheet's City column: Vietnam north to south, then the rest of the world.
REGIONS = [
    ('Miền Bắc', [('Hanoi', 'Hà Nội'), ('Hưng Yên', 'Hưng Yên')]),
    ('Miền Trung', [('Huế', 'Huế'), ('Đà Nẵng', 'Đà Nẵng')]),
    ('Miền Nam', [('Ho Chi Minh City', 'TP. Hồ Chí Minh'), ('Đồng Nai', 'Đồng Nai'),
                  ('Bình Dương', 'Bình Dương'), ('Phú Quốc', 'Phú Quốc')]),
    ('Châu Á', [(c, c) for c in ('Singapore', 'Hong Kong', 'Taipei')]),
    ('Châu Âu', [(c, c) for c in ('London', 'Cambridge', 'Birmingham', 'Nottingham', 'Paris', 'Brussels',
                                  'Stuttgart', 'Munich', 'Madrid', 'Lisbon', 'Vilnius')]),
    ('Bắc Mỹ', [(c, c) for c in ('San Francisco', 'Palo Alto', 'Menlo Park', 'Stanford', 'Mountain View',
                                 'Los Altos', 'Santa Clara', 'Seattle', 'Redmond', 'Toronto')]),
]
known = {c for _, cities in REGIONS for c, _ in cities}
people = []
for p in data['people']:
    if p['slug'] in address:
        p = settle(p, address[p['slug']])
    people.append(p)
missing = sorted(p['slug'] for p in people if p.get('city') not in known)
assert not missing, f'no region for these cities: {missing}'


def row(p):
    lang = LANG[p['lang']]
    note = (f'<span class="g-check">{html.escape(p["check"])}</span>' if p['check'] else '')
    tag = '<span class="g-lang">English</span>' if lang == 'en' else ''
    q = ' '.join([p['name'], p['org'], p['city'], p['slug']]).lower()
    return (f'<li data-slug="{p["slug"]}" data-q="{html.escape(q)}">'
            f'<a href="../{p["slug"]}/" lang="{lang}">{html.escape(p["name"])}{tag}</a>'
            f'<span class="g-org">{html.escape(p["org"])}</span>{note}</li>')


sections = []
for region, cities in REGIONS:
    blocks, n = [], 0
    for city, label in cities:
        rows = [row(p) for p in people if p['city'] == city]
        if not rows:
            continue
        n += len(rows)
        blocks.append(f'<div class="g-city"><h3>{label} <span class="g-n">{len(rows)}</span></h3>\n<ol>\n'
                      + '\n'.join(rows) + '\n</ol></div>')
    if n:
        sections.append(f'<section><h2>{region} <span class="g-n">{n}</span></h2>\n'
                        + '\n'.join(blocks) + '\n</section>')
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
  .g-city + .g-city {{ margin-top: 1.4rem; }}
  h3 {{ margin: 1rem 0 0.2rem; font-size: 1rem; font-weight: 400; font-style: italic; }}
  .g-lang {{ margin-left: 0.5rem; font-size: 0.8rem; font-style: italic; color: var(--faint); }}
  ol {{ list-style: none; margin: 0; padding: 0; }}
  li {{ display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 0.2rem 1.2rem;
    padding: 0.5rem 0; border-bottom: 1px solid var(--hair); }}
  li a {{ color: var(--ink); text-decoration: none; }}
  li a:hover {{ text-decoration: underline; text-underline-offset: 0.18em; }}
  .g-org {{ color: var(--faint); font-size: 0.95rem; }}
  .g-check {{ grid-column: 1 / -1; font-size: 0.85rem; font-style: italic; color: #a0522d; }}
  .g-none {{ display: none; margin-top: 2rem; text-align: center; font-style: italic; color: var(--faint); }}
  .g-cols {{ display: none; }}
  .g-contact {{ font-size: 0.9rem; overflow-wrap: anywhere; }}

  .has-contacts main {{ max-width: 84rem; }}
  .has-contacts .g-find {{ max-width: 46rem; margin-inline: auto; }}
  .has-contacts li, .has-contacts .g-cols {{ display: grid; gap: 0.2rem 1.2rem;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.2fr) minmax(0, 0.9fr) minmax(0, 1.5fr) minmax(0, 1.3fr); }}
  .has-contacts .g-cols {{ position: sticky; top: 0; z-index: 1; margin-top: 2rem; padding: 0.6rem 0;
    background: var(--paper); border-bottom: 1px solid var(--rule); font-size: 0.9rem; font-style: italic; color: var(--faint); }}
  li[hidden], .has-contacts li[hidden], .g-lock[hidden] {{ display: none; }}
  .g-lock {{ display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; align-items: baseline; margin: 1rem 0 0; }}
  .g-lock input {{ flex: 1 1 12rem; min-width: 0; font: inherit; color: var(--ink); background: none; border: 0;
    border-bottom: 1px solid var(--rule); border-radius: 0; padding: 0.55rem 0.8rem; }}
  .g-lock button {{ font: inherit; color: var(--ink); background: none; border: 0; border-bottom: 1px solid var(--rule);
    border-radius: 0; padding: 0.55rem 0.2rem; cursor: pointer; }}
  .g-lock input:focus, .g-lock button:hover {{ border-bottom-color: var(--ink); }}
  .g-lock p {{ flex: 1 0 100%; margin: 0; color: var(--faint); font-style: italic; }}
  @media (max-width: 540px) {{ li {{ grid-template-columns: 1fr; }} }}
  @media (max-width: 800px) {{
    .has-contacts li {{ grid-template-columns: 1fr; }}
    .has-contacts .g-cols, .g-contact:empty {{ display: none; }}
  }}
</style>
</head>
<body>
<main>
<header>
  <h1>Wish gallery</h1>
  <p class="g-sub">{len(people)} cards: {sum(1 for p in people if LANG[p['lang']] == 'vi')} in Vietnamese, {sum(1 for p in people if LANG[p['lang']] == 'en')} in English. {to_check} still need anh/chị or thầy/cô chosen.</p>
  <input class="g-find" type="search" placeholder="Find a name, organisation or city" aria-label="Find a name, organisation or city">
  <form class="g-lock" hidden>
    <input type="password" autocomplete="current-password" required placeholder="Password for phone, email and channel" aria-label="Password for phone, email and channel">
    <button type="submit">Show contacts</button>
    <p role="status"></p>
  </form>
</header>
<div class="g-cols" aria-hidden="true"><span>Name</span><span>Organisation</span><span>Phone</span><span>Email</span><span>Existing channel</span></div>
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
    document.querySelectorAll('.g-city, section').forEach(s => s.hidden = !s.querySelector('li:not([hidden])'));
    none.style.display = shown ? 'none' : 'block';
  }});
  // Private columns: from contacts.json where it sits beside this page, else from its locked copy.
  const load = url => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);
  const show = contacts => {{
    for (const row of rows) {{
      const [li] = row, c = contacts[li.dataset.slug] || {{}};
      const cells = ['phone', 'email', 'channel'].map(k => {{
        const cell = document.createElement('span');
        cell.className = 'g-contact';
        cell.textContent = c[k] || '';
        return cell;
      }});
      li.querySelector('.g-org').after(...cells);
      row[1] += ' ' + fold(cells.map(x => x.textContent).join(' '));
    }}
    document.querySelector('.g-find').placeholder = 'Find a name, organisation, city or contact';
    document.body.classList.add('has-contacts');
  }};
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const unlock = async (box, password) => {{
    const secret = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({{ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(box.salt), iterations: box.iterations }},
      secret, {{ name: 'AES-GCM', length: 256 }}, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({{ name: 'AES-GCM', iv: bytes(box.iv) }}, key, bytes(box.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }};
  (async () => {{
    const open = await load('contacts.json');
    if (open) return show(open);
    const box = await load('contacts.locked.json');
    if (!box) return;
    const form = document.querySelector('.g-lock'), input = form.querySelector('input'), said = form.querySelector('p');
    form.hidden = false;
    form.addEventListener('submit', async e => {{
      e.preventDefault();
      const button = form.querySelector('button');
      button.disabled = true; said.textContent = '';
      try {{
        show(await unlock(box, input.value.trim()));
        form.remove();
      }} catch {{
        said.textContent = 'That password did not work. Try again.';
        button.disabled = false; input.select();
      }}
    }});
  }})();
</script>
</body>
</html>
'''
(site / GALLERY).mkdir(exist_ok=True)
(site / GALLERY / 'index.html').write_text(page)
print(f'built /{GALLERY}/ listing {len(people)} cards')
