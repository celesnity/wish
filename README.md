# Lilies, a wish

A get-well page set in the style of Binh Pham's [Digital Plant](https://github.com/pham-tuan-binh/digital-plants). A short wish writes itself in at 100 tokens a second, then a bunch of double-flowered white lilies, flushed pink at the heart, grows on cream paper from the L-system rules printed under it.

## What's here

| Path | What it is |
| --- | --- |
| `lilies/page.tsx` | The page: heading, wish, then the lily plate, laid out like the book's Tết chapter |
| `lilies/Wish.tsx` | The wish that streams in, one token every 10 ms |
| `lilies/WhenReached.tsx` | Holds the lilies back until half the plate is on screen, so they grow in front of the reader |
| `lilies/lilies.ts` | The wish text and the lily's rules (axiom, rewriting rules, turtle, colours) |
| `lilies/extra.css` | Styles for the streaming text |
| `lilies/tree.ts` | The Christmas fir grown under every Christmas card: its rules, needles, ornaments and star |
| `lilies/TreeCanvas.tsx` | Paints the fir with the book's pencil and brush: needles, ornaments, lights, the star and the presents |
| `data/pages-v5.json` | The holiday wishes, draft v5: 212 people and teams, the shared letters (one text per language, written out per form of address), the subtitles and the closings |
| `pages/build.py` | Writes one page per Vietnamese card to `site/<slug>/`, and the one English page to `site/christmas-2026/`; captions per language are set here |
| `lilies/card.ts` | Reads a personal page's text, so the same page code serves every card |
| `data/address.json` | Forms of address (anh, chị, thầy, cô) settled since the sheet, with the evidence for each |
| `vendor-react.sh` | Bundles React into `site/vendor/`, so the pages need no CDN |
| `site/` | The built pages: static files, ready to serve |
| `birthday/` | Thành Duy's birthday page, served at `/thanh-duy`: the words are in `build.py`, which rebuilds just this page |
| `build.sh` | Builds `site/` |
| `.claude/skills/digital-plant/` | The Digital Plant skill: how to make pages in the book's style (`SKILL.md`), its build scripts, and Binh Pham's original code in `digital-plants/` (see `UPSTREAM.md`) |

## Change the lilies

The bunch comes from these rules, in `lilies/lilies.ts`:

```
ω : FFF[--B][-A][A][+A][++B]
A -> FF[+L]FFB
B -> FF[-L]FFC
C -> FF[+L]FFH
H -> F[+++FFK][---FFK]FF[++FFFK][--FFFK]FFFL
δ = 17°,  n = 5
```

`F` is a step of stem, `L` a leaf (also used for the closed buds), and `K` an open flower. `+` and `-` turn by δ, and `[ ]` branch. Five stems leave one point, and their lengths are fixed so the heads open together. Each head has four flowers and one bud left closed at the top.

## Build

The page uses the book's own components, so it compiles inside Binh Pham's code. A copy of it comes with the skill, so you don't need to clone it:

```bash
./build.sh
```

The first run installs that copy's dependencies with `npm ci`. Then the build writes `site/`. To build against another checkout instead, pass its path: `./build.sh path/to/digital-plants`.

Each Vietnamese card is `site/<slug>/index.html`, served at `/<slug>`. Every English contact gets the same page, `/christmas-2026`. `/wish-gallery` lists every Vietnamese card and the English page with a link, a search box, and a note on the ones whose form of address is still to choose. Phone, email and channel columns appear only where the private, git-ignored `site/wish-gallery/contacts.json` exists. To change a sign-off for everyone, edit `closings` in `data/pages-v5.json` and rebuild (or run `python3 pages/build.py`).

To view the page, serve `site/`:

```bash
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000/christmas-2026/ for the English page.

React is served from the site itself: `vendor-react.sh` (run by `build.sh`) bundles the React installed in the Digital Plant copy into `site/vendor/`, and the import map in each `index.html` points there. The pages load nothing from a CDN except the EB Garamond font from Google Fonts.

## Credit

The drawing engine, the components in `site/components` and `site/lib`, the code in `.claude/skills/digital-plant/digital-plants/`, and the visual style are Binh Pham's, from [Digital Plant](https://github.com/pham-tuan-binh/digital-plants). That repository has no licence, so keep this repo private unless he agrees otherwise.

Claude Code picks up the skill when it works in this repo. Ask it for a new page "in the style of Digital Plant" and it follows `SKILL.md`.
