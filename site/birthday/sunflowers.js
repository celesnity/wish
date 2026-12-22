/*
 * A bunch of sunflowers, tied at the base: five stems that carry leaves on
 * alternate sides and spend everything else on one heavy head each. The outer
 * pair stop a node early, so the heads sit in two rows instead of one.
 */
const sunflowers = {
    id: "hd",
    name: "Bó hoa hướng dương",
    latin: "Helianthus annuus",
    english: "sunflower",
    note: "Hoa hướng dương.",
    structure: "Five unbranched stems from one point, each ending in a single head.",
    axiom: "FF[--C][-B][A][+B][++C]",
    rules: [
        "A -> FFF[+L]FFD",
        "D -> FFF[-L]FFE",
        "E -> FFFFFFFK",
        "B -> FF[-L]FFFM",
        "M -> FF[+L]FFFFFK",
        "C -> FF[+L]FFFH",
        "H -> FF[-L]FFFK",
    ].join("\n"),
    steps: 4,
    turtle: { angle: 21, taper: 0.9, jitter: 3, tropism: 0.6, leafSize: 4, flowerSize: 4.4 },
    flower: { outer: "#e0b544", heart: "#6b4a21" },
    petals: 18,
    rings: 2,
    heartScale: 0.42,
    scale: 1,
    minDraw: 10,
};
/** One bunch per wish: the same rules, with the angle, sizes and yellow a little different. */
export function grow() {
    const [seed, ...raw] = crypto.getRandomValues(new Uint32Array(5));
    const [a, b, c, d] = raw.map((n) => n / 2 ** 32);
    const hex = (n) => Math.round(n).toString(16).padStart(2, "0");
    return {
        ...sunflowers,
        seed: seed >>> 1,
        turtle: { ...sunflowers.turtle, angle: 20 + 2.5 * a, flowerSize: 4.2 + 0.4 * b },
        flower: { outer: `#${hex(218 + 14 * c)}${hex(170 + 20 * c)}${hex(58 + 20 * d)}`, heart: "#6b4a21" },
    };
}
