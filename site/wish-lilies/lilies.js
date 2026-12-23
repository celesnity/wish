export const WISH = [
    "We were saddened to hear that you had been admitted to hospital. All of us at Celesnity wanted to send you something that might bring a little brightness to your day.",
    "We would have loved to bring you a bouquet of fresh lilies. But as hospital rooms are not always the most welcoming places for flowers, we thought we would grow you a little garden of our own. One that needs no water, never wilts, and will be here whenever you wish to visit it.",
    "There is something rather special about these lilies. They begin to grow the very moment you open this letter. Every curve of their stems, every unfolding petal and every delicate shade of pink comes together in a way unique to you. Of all the bouquets that could ever bloom, this particular one belongs to you alone. There will never be another quite like it.",
    "There is also something beautiful about the way a flower grows. Quietly, patiently, a little more each day. We hope you will allow yourself the same kindness, taking all the time you need to rest, heal and regain your strength.",
    "As Christmas approaches and another year draws to a close, we wish you both a very Merry Christmas and a Happy New Year. May the coming year bring you good health, enduring happiness, and countless more beautiful moments together. Above all, we hope that very soon, the two of you will be celebrating these occasions in the warmth and comfort of your own home.",
    "Until then, please know that you are very much in our thoughts.",
];
const card = typeof document === "undefined" ? undefined : document.documentElement.dataset.bouquet;
const key = card ? `celesnity:wish:lilies:${card}:v1` : "celesnity:wish:lilies:v1";
let sessionId;
export function bouquetId() {
    if (sessionId)
        return sessionId;
    try {
        const saved = localStorage.getItem(key);
        if (saved && /^[0-9a-f]{32}$/.test(saved))
            return sessionId = saved;
    }
    catch { /* Storage can be disabled for local files. */ }
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    sessionId = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
    try {
        localStorage.setItem(key, sessionId);
    }
    catch { /* Keep this page’s bouquet. */ }
    return sessionId;
}
// Keep the original five stems and double flowers within the plate's bounds.
export function personalLily() {
    const id = bouquetId();
    const unit = (i) => parseInt(id.slice(i, i + 4), 16) / 65535;
    const pink = (base, offset) => "#" + base.map((c, i) => (c + Math.round((unit(offset + i * 2) - 0.5) * 18)).toString(16).padStart(2, "0")).join("");
    return {
        ...lily,
        seed: parseInt(id.slice(0, 8), 16),
        turtle: {
            ...lily.turtle,
            angle: 15.5 + 3 * unit(8),
            jitter: 4 + 2 * unit(12),
            flowerSize: 4.9 + 0.6 * unit(16),
        },
        flower: { outer: pink([234, 182, 198], 20), heart: pink([222, 138, 166], 24) },
        heartScale: 0.37 + 0.1 * unit(28),
    };
}
/*
 * One bunch, as it comes from the florist: five stems gathered at the base,
 * each running up through its leaves to a head of flowers, with the buds
 * above them still closed. A bud is drawn as what it is, a green sheath
 * at the end of its stalk, so it is placed with the leaf symbol.
 */
const lily = {
    id: "ly",
    name: "Hoa ly k\u00e9p tr\u1eafng h\u1ed3ng",
    latin: "Lilium, double Oriental hybrid",
    english: "double white lily, flushed pink",
    note: "Double white lilies, flushed pink at the heart.",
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
    turtle: { taper: 0.9, tropism: 0.5, leafSize: 4 },
    // six outer tepals with two more layers set between them: the stamens turned to petals
    petals: 6,
    rings: 3,
    scale: 1,
    minDraw: 10,
};
