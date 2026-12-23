import { bouquetId } from "./lilies.js";
/*
 * A Christmas fir.
 *
 * The leader climbs one step at a time and leaves a whorl of four boughs at
 * every step: a long pair that sweeps out and down, and a short pair held
 * close to the trunk, which fills the middle of the tree. A bough, once made,
 * adds a step of its own each time the leader does (the short pair every
 * other time), so the oldest whorl is the widest and the crown comes to a
 * point without ever being told to. Each step of a bough carries needles and
 * a twig to either side. Now and then one carries an ornament. The last
 * symbol of the axiom is the star, which the turtle reaches only at the top.
 */
const fir = {
    id: "thong",
    name: "C\u00e2y th\u00f4ng Noel",
    latin: "Abies, dressed for Christmas",
    english: "Christmas fir",
    note: "A Christmas fir, with a star at the top and presents beneath.",
    structure: "The leader leaves a whorl of boughs at every step and each bough keeps growing, so the oldest are the longest and the crown comes to a point.",
    axiom: "FFXK",
    rules: [
        // the leader: a step up, a long bough and a short one to each side, and on
        "X -> F[+++++P][-----Q][+++++++M][-------N]LX",
        // a long bough to the left: a step, a twig below and one above, needles, sometimes an ornament
        "P -> 0.88 : F[++FL][--FL]LP",
        "P -> 0.12 : F[++FL][--FL]LKP",
        // the same to the right, where below is the other turn
        "Q -> 0.88 : F[--FL][++FL]LQ",
        "Q -> 0.12 : F[--FL][++FL]LKQ",
        // the short boughs rest every other step
        "M -> U",
        "U -> F[++FL][--FL]LM",
        "N -> V",
        "V -> F[--FL][++FL]LN",
    ].join("\n"),
    steps: 11,
    turtle: { taper: 0.56, tropism: 2.6, leafSize: 1, flowerSize: 0.7 },
    scale: 1,
    minDraw: 200,
};
/** Each reader's tree: its own lean, its own needles, its own ornaments. */
export function personalTree() {
    const id = bouquetId();
    const unit = (i) => parseInt(id.slice(i, i + 4), 16) / 65535;
    return {
        ...fir,
        seed: parseInt(id.slice(0, 8), 16),
        turtle: {
            ...fir.turtle,
            angle: 21 + 2 * unit(8),
            jitter: 4 + 3 * unit(12),
        },
    };
}
