# Lilies, a wish

A get-well page set in the style of Binh Pham's [Digital Plant](https://github.com/pham-tuan-binh/digital-plants). A short wish writes itself in at 100 tokens a second, then a bunch of pink lilies grows on cream paper from the L-system rules printed under it.

## What's here

| Path | What it is |
| --- | --- |
| `lilies/page.tsx` | The page: heading, wish, then the lily plate, laid out like the book's Tết chapter |
| `lilies/Wish.tsx` | The wish that streams in, one token every 10 ms |
| `lilies/lilies.ts` | The wish text and the lily's rules (axiom, rewriting rules, turtle, colours) |
| `lilies/extra.css` | Styles for the streaming text and the credit line |
| `lilies/footer.html` | The credit line |
| `site/` | The built page: static files, ready to serve |
| `build.sh`, `tools/` | The build |

## Change the lilies

The bunch comes from these rules, in `lilies/lilies.ts`:

```
ω : FFF[--B][-A][A][+A][++B]
A -> FF[+L]FFB
B -> FF[-L]FFC
C -> FF[+L]FFH
H -> F[+++FFK][---FFK]FF[++FFFL][--FFFL]FFFL
δ = 17°,  n = 5
```

`F` is a step of stem, `L` a leaf (also used for the closed buds), and `K` an open flower. `+` and `-` turn by δ, and `[ ]` branch. Five stems leave one point, and their lengths are fixed so the heads open together. Each head has two flowers and three buds above them.

## Build

The page uses the book's own components, so it compiles inside a checkout of that repo:

```bash
git clone https://github.com/pham-tuan-binh/digital-plants
```

```bash
(cd digital-plants && npm ci)
```

```bash
./build.sh ./digital-plants
```

This writes `site/`. To view it, serve that folder:

```bash
python3 -m http.server 8000 --directory site
```

React comes from jsDelivr through an import map in `index.html`, so there is no bundler.

## Credit

The drawing engine, the components in `site/components` and `site/lib`, and the visual style are Binh Pham's, from [Digital Plant](https://github.com/pham-tuan-binh/digital-plants). That repository has no licence, so keep this repo private unless he agrees otherwise.
