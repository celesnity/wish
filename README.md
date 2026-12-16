# Lilies, a wish

A get-well page set in the style of Binh Pham's [Digital Plant](https://github.com/pham-tuan-binh/digital-plants). A short wish writes itself in at 100 tokens a second, then a bunch of double-flowered white lilies, flushed pink at the heart, grows on cream paper from the L-system rules printed under it.

## What's here

| Path | What it is |
| --- | --- |
| `lilies/page.tsx` | The page: heading, wish, then the lily plate, laid out like the book's Tết chapter |
| `lilies/Wish.tsx` | The wish that streams in, one token every 10 ms |
| `lilies/WhenReached.tsx` | Holds the lilies back until half the plate is on screen, so they grow in front of the reader |
| `lilies/lilies.ts` | The wish text and the lily's rules (axiom, rewriting rules, turtle, colours) |
| `lilies/extra.css` | Styles for the streaming text and the credit line |
| `lilies/footer.html` | The credit line |
| `site/` | The built page: static files, ready to serve |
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

To view the page, serve `site/`:

```bash
python3 -m http.server 8000 --directory site
```

React comes from jsDelivr through an import map in `index.html`, so there is no bundler.

## Credit

The drawing engine, the components in `site/components` and `site/lib`, the code in `.claude/skills/digital-plant/digital-plants/`, and the visual style are Binh Pham's, from [Digital Plant](https://github.com/pham-tuan-binh/digital-plants). That repository has no licence, so keep this repo private unless he agrees otherwise.

Claude Code picks up the skill when it works in this repo. Ask it for a new page "in the style of Digital Plant" and it follows `SKILL.md`.
