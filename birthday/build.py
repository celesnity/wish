"""Write Thành Duy's birthday page at site/thanh-duy/index.html.

It is the same page as every other card, with its own letter and its own bunch of lilies.
Change the words here, then run python3 birthday/build.py.
"""
import html, json
from pathlib import Path

SLUG = 'thanh-duy'
CARD = {
    'lang': 'vi',
    'title': 'Chúc mừng sinh nhật, Thành Duy',
    'subtitle': 'Vài dòng và một bó hoa từ cả team Celesnity.',
    'paragraphs': [
        'Hôm nay là sinh nhật Duy, nên cả team gác công việc lại một chút để viết cho Duy vài dòng. Cảm ơn Duy vì đã ở đây cùng cả team.',
        'Có những ngày mọi thứ chạy trơn tru, cũng có những ngày chẳng có gì chịu chạy. Ngày nào có Duy thì cũng vui hơn.',
        'Cả team trồng tặng Duy một bó hoa ly. Hoa lớn lên lặng lẽ, mỗi ngày một chút, không vội. Chúc Duy tuổi mới cũng như thế: khỏe, vui, ngủ đủ giấc, và lớn lên theo cách của riêng mình.',
    ],
    'closing': ['Sinh nhật thật vui nhé,', 'Cả team Celesnity'],
    'caption': 'Hoa ly kép trắng, ửng hồng nơi nhụy.',
}

site = Path(__file__).resolve().parents[1] / 'site'
s = (site / 'index.html').read_text()
start, end = s.index('<title>'), s.index('</title>')
s = s[:start] + '<title>' + html.escape(CARD['title']) + s[end:]
start = s.index('<meta name="claude:search" content="'); end = s.index('>', start)
s = s[:start] + f'<meta name="claude:search" content="{html.escape(CARD["subtitle"])}"' + s[end:]
blob = json.dumps(CARD, ensure_ascii=False).replace('</', '<\\/')
for a, b in [
    ('<html lang="en">', f'<html lang="vi" data-bouquet="{SLUG}">'),
    ('<meta name="viewport"', '<meta name="robots" content="noindex, nofollow">\n<meta name="viewport"'),
    ('href="styles.css"', 'href="../styles.css"'),
    ('src="main.js"', 'src="../main.js"'),
    ('"./vendor/', '"../vendor/'),
    ('<div id="root"></div>', f'<script id="wish-card" type="application/json">{blob}</script>\n<div id="root"></div>'),
]:
    assert a in s, a
    s = s.replace(a, b)
out = site / SLUG
out.mkdir(exist_ok=True)
(out / 'index.html').write_text(s)
print(f'built site/{SLUG}')
