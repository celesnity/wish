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
        name: "Hoa ly h\u1ed3ng",
        latin: "Lilium, Oriental hybrid",
        english: "pink lily",
        note: "In Vi\u1ec7t Nam it is the flower for good wishes, bought by the stem and carried in by hand. A bunch is never all open at once. The lowest flowers open first and the green buds above them wait their turn, so it goes on blooming for a week or more after it arrives. That is the whole of the wish: not everything at once, a little more every day.",
        structure: "Five stems leave the same point and climb through their leaves, the middle ones longest, so every head opens at the same height. Each head throws out two flowers and keeps three buds closed above them.",
        axiom: "FFF[--B][-A][A][+A][++B]",
        rules: [
            // each stem climbs a fixed number of leaf pairs, so the heads arrive together
            "A -> FF[+L]FFB",
            "B -> FF[-L]FFC",
            "C -> FF[+L]FFH",
            // a head: two flowers thrown out to the sides, three buds still closed above them
            "H -> F[+++FFK][---FFK]FF[++FFFL][--FFFL]FFFL",
        ].join("\n"),
        steps: 5,
        seed: 3,
        turtle: { angle: 17, taper: 0.9, jitter: 5, tropism: 0.5, leafSize: 4, flowerSize: 5 },
        flower: { outer: "#df3f7c", heart: "#f1f2b8" },
        petals: 3,
        rings: 2,
        heartScale: 0.24,
        scale: 1,
        minDraw: 10,
    },
];
