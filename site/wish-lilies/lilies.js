/* The wish, in the voice of the note at the front of the book. */
export const WISH = [
    "I wanted to bring you lilies, but hospital wards are wary of flowers with that much pollen and that much scent. So I grew these instead, one letter at a time. They need no water, no vase and no one’s permission, and they will not wilt on the windowsill.",
    "Each stem began as a single symbol. Every pass of the rules added a little: a step of stem, a leaf to one side, a leaf to the other, until the plant decided it was ready to open. Mending goes like that too, I think. Small steps, repeated, at their own pace. Nobody asks a lily to hurry.",
    "So rest. Let the days be slow, and let someone else fetch the tea. The bunch below opens as you reach it, with the few lines that grew it printed underneath. Get well soon. When you are ready, we will sit in a real garden together.",
];
/*
 * One bunch, as it comes from the florist: five stems gathered at the base,
 * each running up through its leaves to a head of flowers, with the buds
 * above them still closed. A bud is drawn as what it is, a green sheath
 * at the end of its stalk, so it is placed with the leaf symbol.
 */
export const LILIES = [
    {
        id: "ly",
        name: "Hoa ly k\u00e9p tr\u1eafng h\u1ed3ng",
        latin: "Lilium, double Oriental hybrid",
        english: "double white lily, flushed pink",
        note: "A double lily is one whose stamens have turned into petals. Where a lily usually has six tepals and six anthers dusted with orange pollen, this one has a dozen or more tepals, layered like a peony, white at the edges and flushing to pink toward the heart, with little or no pollen at all. It is the lily least likely to stain a sheet or trouble a ward, which is why it is the one in this bunch. It still opens slowly, a few flowers at a time, while the last green bud on each stem waits its turn.",
        structure: "Five stems leave the same point and climb through their leaves, the middle ones longest, so every head opens at the same height. Each head throws out four flowers and keeps one bud closed at the top.",
        axiom: "FFF[--B][-A][A][+A][++B]",
        rules: [
            // each stem climbs a fixed number of leaf pairs, so the heads arrive together
            "A -> FF[+L]FFB",
            "B -> FF[-L]FFC",
            "C -> FF[+L]FFH",
            // a head: four flowers thrown out around the stem, one bud still closed at the top
            "H -> F[+++FFK][---FFK]FF[++FFFK][--FFFK]FFFL",
        ].join("\n"),
        steps: 5,
        seed: 3,
        turtle: { angle: 17, taper: 0.9, jitter: 5, tropism: 0.5, leafSize: 4, flowerSize: 5.2 },
        // pale blush tepals; the layers deepen toward the middle, and a rose wash sits at the heart
        flower: { outer: "#eab6c6", heart: "#de8aa6" },
        // six outer tepals with two more layers set between them: the stamens turned to petals
        petals: 6,
        rings: 3,
        heartScale: 0.42,
        scale: 1,
        minDraw: 10,
    },
];
