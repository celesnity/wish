---
name: digital-plant
description: Make pages in the style of Binh Pham's "Digital Plant" book (github.com/pham-tuan-binh/digital-plants), where plants grow on screen from L-system rules in graphite and watercolour on cream paper. Use when the user wants a plant, flower, garden, wish or card page "like Digital Plant", L-system plants drawn by hand, or a new chapter or specimen in that book's style.
---

# Digital Plant

An illustrated book about Lindenmayer systems. A word of symbols is rewritten in parallel, handed to a turtle, and drawn on canvas as a pencil line with watercolour dabs. Every figure is drawn when it is reached, from the rules printed underneath it.

The code is the reference. Binh Pham's original repository is vendored unchanged in `digital-plants/` beside this file (upstream commit `3b70fa4`; see `UPSTREAM.md`). Run `npm ci` in it once. Read `app/page.tsx`, `components/Tet.tsx`, `components/Scene.tsx` and `lib/flora.ts` before writing anything. Build new pages **from its components**, never from look-alikes.

## The rules (follow strictly)

**The page is a book.**
- Use one ink, one typeface and one paper: ink `#2a2620` and faint `#6e6559` on paper `#f7f3ea`, with a paper-grain overlay. EB Garamond for everything, including the notation. All of this comes from `app/globals.css`. Use it unchanged.
- Hierarchy comes from size, spacing, italics and small capitals, never from colour. Colour belongs only to the plants.
- No cards, boxes, gradients, shadows, icons, backgrounds or extra fonts. Controls read as text with a rule under them.
- Every page is a `Scene` with a lot of air around it, wrapped in `Story`, which raises each scene once as it is reached. Nothing slides sideways.

**The layout of a chapter.** `components/Tet.tsx` is the template:
1. `PageHead` with a title and a one-line italic `rubric`. It has no number.
2. The first paragraph has `className="lead"`, which gives it a versal and a small-caps first line. Then plain paragraphs, justified.
3. For each plant: a `p.movement` containing `span.movement-n` (the name, in small caps) and `span.movement-count` (*Latin, the english name*), then the `note` paragraph.
4. A `Plate` whose `caption` reads `"<name>, grown from these rules."` and whose `system={{axiom, rules, angle, steps}}`, so the rules are printed under the figure. Inside it goes `<FloraFigure plant={…} />`.
- A picture of a plant is worth little here; the rules that made it are the point. Every figure carries its system.

**The plants.**
- Describe each one as a `Flora` object (see `lib/flora.ts`): `axiom`, `rules` (one per line, with weights like `A -> 0.7 : F[+L]FA`), `steps`, `seed`, `turtle` (`angle`, plus optionally `taper`, `jitter`, `tropism`, `leafSize`, `flowerSize`, `organCap`), `flower: {outer, heart}`, `petals`, `rings`, `heartScale`, `scale` and `minDraw`.
- Symbols: `F G A B S` draw, `f g` move without drawing, `+ -` turn by δ, `[ ]` push and pop the turtle, `L` places a leaf, `K` a flower. Any other letter is a bud that draws nothing and exists only to be rewritten.
- Growth happens at the tip: put the recursive letter at the end of the successor. A flowering production ends the axis, and that switch only goes one way.
- `growFlora` walks seeds until the plant has bloomed and is at least `minDraw` strokes long. Keep the walk.
- Colours stay muted enough to sit beside graphite. Pick them from the plant itself. Leaves are green dabs, never outlines.
- Never draw plain vector lines and never use photographs. `PlantCanvas` does all of the drawing: ribbons, grain, ghosting and stamped watercolour, under the shared frame budget in `lib/schedule.ts`.

**The voice.** Plain declarative sentences, with botanical precision and no slogans or exclamation marks. Say what the plant is in the world, then what its production does and why the shape follows from it. Quote *The Algorithmic Beauty of Plants* only with attribution.

## Building a page

1. Write the page as a `.tsx` file inside a checkout (the vendored `digital-plants/` or a fresh clone), in a folder of its own (for example `mypage/page.tsx`), importing `@/components/...` and `@/lib/...`. Put new plants and any small client component beside it, starting with `"use client"` and following the book's own components.
2. Build it to static files:
   ```bash
   .claude/skills/digital-plant/scripts/build.sh <checkout> mypage/page.tsx <out dir> "<Title>" "<claude:search text>" [extra.css] [footer.html]
   ```
   The script compiles with the repository's own `tsc` (type errors are reported but don't stop the build), rewrites the imports for the browser, copies `globals.css`, and writes `index.html` from `assets/index.html`. That page loads React 19 from jsDelivr through an import map and EB Garamond from Google Fonts. Both are allowed in a Claude artifact.
3. Serve the out dir to check it (`python3 -m http.server`). Plates draw only once they are on screen, and only while the browser pane is visible.
4. To publish as an artifact, use `publish_files` with every file in the out dir, keeping their paths. Credit the book: a single muted line, or a colophon that names Binh Pham's *Digital Plant* with a link to the repository.

## Extras that fit the book

- Text that writes itself in, such as a wish or a letter: reserve the unwritten rest in transparent ink so the paragraph never reflows, reveal it a few letters at a time once the paragraph is on screen, pause at punctuation and between paragraphs, let a tap finish it, and skip the animation under `prefers-reduced-motion`.
- Keep any CSS you add to a few rules, in the book's own variables (`--ink`, `--faint`, `--rule`).
