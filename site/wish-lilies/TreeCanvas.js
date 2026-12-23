import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useMemo, useRef } from "react";
import { interpret } from "../lib/lsystem.js";
import { growFlora } from "../lib/flora.js";
import { ink, rng, stamp, wash } from "../lib/ink.js";
const NEEDLES = ["#2c5540", "#35634a", "#427353", "#52845b", "#679667", "#84a97a"];
const BALLS = [
    { body: "#b9463f", shade: "#8a2c30" },
    { body: "#d2a544", shade: "#a87a2a" },
    { body: "#b9463f", shade: "#8a2c30" },
    { body: "#c9675a", shade: "#96383f" },
];
const PAPER = "rgba(247,243,234,";
function useMarks(plant) {
    return useMemo(() => {
        const grown = growFlora(plant, plant.seed);
        const d = interpret(grown.word, { step: 1, budget: 12_000, seed: grown.seed, ...plant.turtle });
        const leader = d.segments.filter((g) => g.depth === 0);
        const topY = Math.max(...leader.map((g) => g.y2));
        const firstBough = d.segments.find((g) => g.depth > 0);
        const baseY = firstBough ? firstBough.y1 : 2;
        const reach = Math.max(...d.segments.map((g) => Math.max(Math.abs(g.x1), Math.abs(g.x2))));
        const up = (y) => Math.min(1, Math.max(0, (y - baseY) / (topY - baseY)));
        const half = (y) => Math.max(0.35, reach * (1 - up(y)));
        const growth = [];
        // The snow the tree stands in.
        growth.push({
            at: -2,
            paint: (ctx, v, r) => {
                const [x, y] = v.P(0, 0);
                stamp(ctx, "#b4bfcc", r, x, y + v.s * 0.1, v.s * reach * 0.95, v.s * 0.42, 0, 0.34);
                stamp(ctx, "#c6cfd9", r, x - v.s * 0.6, y + v.s * 0.16, v.s * reach * 0.6, v.s * 0.3, 0, 0.3);
            },
        });
        for (const g of d.segments)
            growth.push({ at: g.srcIndex, paint: wood(g, baseY) });
        // A pale first wash behind each whorl, laid as the leader reaches it.
        for (const g of leader) {
            if (g.y2 <= baseY)
                continue;
            growth.push({
                at: g.srcIndex + 0.5,
                paint: (ctx, v, r) => {
                    const y = g.y2 - 0.55;
                    const [x, py] = v.P(0, y);
                    stamp(ctx, "#6f9a72", r, x, py, v.s * half(y) * 1.25, v.s * 0.95, 0, 0.2);
                },
            });
        }
        const leaves = d.ornaments.filter((o) => o.kind === "leaf");
        for (const o of leaves) {
            // Deep in the tree the needles are in shade; out at the tips they catch the light.
            const out = Math.min(1, Math.abs(o.x) / half(o.y));
            growth.push({ at: o.srcIndex, paint: needles(o, out, up(o.y)) });
        }
        growth.sort((a, b) => a.at - b.at);
        // The tree grows first. Then it is dressed, from the bottom up, and the star goes on last.
        const flowers = d.ornaments.filter((o) => o.kind === "flower");
        const star = flowers.filter((o) => o.depth === 0);
        const hung = flowers.filter((o) => o.depth > 0).sort((a, b) => a.y - b.y);
        const pick = rng(grown.seed * 13 + 5);
        const lights = leaves.filter((o) => o.depth === 2 && pick() < 0.09);
        const GROW = 2600;
        const marks = growth.map((m, i) => ({ t: (GROW * i) / growth.length, paint: m.paint }));
        let t = GROW + 150;
        for (const o of lights)
            marks.push({ t: (t += 22), paint: light(o) });
        hung.forEach((o, i) => marks.push({ t: (t += 85), paint: ball(o, BALLS[i % BALLS.length]) }));
        t += 260;
        for (const o of star)
            marks.push({ t, paint: starAt(o) });
        // Last of all, the presents are set down under the boughs, the ones at the back first.
        t += 320;
        for (const g of GIFTS)
            marks.push({ t: (t += 170), paint: gift(g) });
        return { marks, bounds: d.bounds };
    }, [plant]);
}
/** Trunk, leader, bough or twig, in pencil. The trunk below the boughs is washed brown. */
function wood(g, baseY) {
    return (ctx, v, r) => {
        const a = v.P(g.x1, g.y1);
        const b = v.P(g.x2, g.y2);
        if (g.depth === 0 && g.y2 <= baseY + 1e-6) {
            // The trunk: a short post of brown, a little wider at the foot, with a pencil edge down each side.
            const w = v.s * 0.2;
            const foot = a[1] > b[1] ? 1.25 : 1;
            const post = [[a[0] - w * foot, a[1]], [b[0] - w, b[1]], [b[0] + w, b[1]], [a[0] + w * foot, a[1]]];
            ctx.save();
            ctx.fillStyle = "rgba(122,92,66,0.85)";
            ctx.beginPath();
            post.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            wash(ctx, post, "#5d4332", r, 0.35, 0.5);
            ink(ctx, [post[0], post[1]], r, { width: v.nib * 0.7, alpha: 0.45, smooth: false, grain: false });
            ink(ctx, [post[3], post[2]], r, { width: v.nib * 0.9, alpha: 0.55, smooth: false, grain: false });
            return;
        }
        const w = g.depth === 0 ? 1.7 : g.depth === 1 ? 1.15 : 0.7;
        ink(ctx, [a, b], r, { width: v.nib * w, alpha: 0.42 + r() * 0.16, smooth: false, grain: g.depth < 2 });
    };
}
/** A spray of needles: a few long thin touches of green, fanned about the way the twig points. */
function needles(o, out, up) {
    return (ctx, v, r) => {
        const [x, y] = v.P(o.x, o.y);
        // The page's y runs down, so the turtle's heading is turned over.
        const a = -o.angle;
        const len = v.s * (o.depth === 2 ? 0.62 : 0.5) * (1 - 0.3 * up) * (0.8 + r() * 0.45);
        const touches = o.depth === 0 ? 2 : 3;
        for (let k = 0; k < touches; k++) {
            const b = a + (k - (touches - 1) / 2) * 0.5 + (r() - 0.5) * 0.3;
            const shade = Math.min(NEEDLES.length - 1, Math.max(0, Math.round(out * 3.4 + r() * 2.2 - 0.4)));
            stamp(ctx, NEEDLES[shade], r, x + Math.cos(b) * len * 0.5, y + Math.sin(b) * len * 0.5, len * 0.78, len * 0.26, b, 0.5 + r() * 0.2);
        }
    };
}
/** A small warm light among the needles. */
function light(o) {
    return (ctx, v, r) => {
        const [x, y] = v.P(o.x, o.y);
        stamp(ctx, "#f0d27a", r, x, y, v.s * 0.3, v.s * 0.3, 0, 0.3);
        stamp(ctx, "#e9bf52", r, x, y, v.s * 0.1, v.s * 0.1, 0, 0.95);
    };
}
/** An ornament: a thread, a ball of colour with its shadow side, and the window's light on it. */
function ball(o, hue) {
    return (ctx, v, r) => {
        const [x, y] = v.P(o.x, o.y);
        const R = v.s * 0.23 * (0.88 + r() * 0.28);
        const drop = R * (0.7 + r() * 0.9);
        const cy = y + drop + R;
        ink(ctx, [[x, y], [x, cy - R * 0.8]], r, { width: v.nib * 0.45, alpha: 0.5, smooth: false, grain: false });
        // It hangs in front of the needles, so they are knocked back first.
        ctx.save();
        ctx.fillStyle = PAPER + "0.9)";
        ctx.beginPath();
        ctx.arc(x, cy, R * 0.92, 0, 7);
        ctx.fill();
        ctx.restore();
        stamp(ctx, hue.body, r, x, cy, R * 1.42, R * 1.42, r() * 6, 0.95);
        stamp(ctx, hue.body, r, x, cy, R * 1.3, R * 1.3, r() * 6, 0.75);
        stamp(ctx, hue.shade, r, x + R * 0.22, cy + R * 0.28, R * 0.85, R * 0.75, 0.6, 0.6);
        ctx.save();
        ctx.fillStyle = PAPER + "0.8)";
        ctx.beginPath();
        ctx.ellipse(x - R * 0.36, cy - R * 0.38, R * 0.2, R * 0.13, -0.7, 0, 7);
        ctx.fill();
        ctx.restore();
        ink(ctx, [[x - R * 0.16, cy - R * 0.95], [x + R * 0.16, cy - R * 0.95]], r, { width: v.nib * 0.8, alpha: 0.55, smooth: false, grain: false });
    };
}
const GIFTS = [
    { x: -2.75, w: 2.0, h: 1.75, tilt: -0.03, box: "#b9463f", shade: "#8a2c30", ribbon: "#e3c067" },
    { x: 2.85, w: 1.7, h: 2.05, tilt: 0.04, box: "#3f6f58", shade: "#2c5540", ribbon: "#efe6d2" },
    { x: 1.45, w: 1.55, h: 1.2, tilt: -0.05, box: "#ead9b4", shade: "#c9b287", ribbon: "#b9463f" },
    { x: -1.35, w: 1.35, h: 1.05, tilt: 0.06, box: "#d2a544", shade: "#a87a2a", ribbon: "#96383f" },
];
/** A present: a box of colour with its shadow side, a lid, a ribbon round it and a bow on top. */
function gift(g) {
    return (ctx, v, r) => {
        const [cx, by] = v.P(g.x, 0);
        const W = g.w * v.s;
        const H = g.h * v.s;
        const lid = H * 0.24;
        const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
        const fill = (pts, colour, alpha) => {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = colour;
            ctx.beginPath();
            pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        };
        const edge = (pts, alpha = 0.5) => {
            for (let i = 0; i < pts.length; i++) {
                ink(ctx, [pts[i], pts[(i + 1) % pts.length]], r, { width: v.nib * 0.8, alpha, smooth: false, grain: false });
            }
        };
        ctx.save();
        ctx.translate(cx, by + v.s * 0.12);
        ctx.rotate(g.tilt);
        // Its shadow on the snow.
        stamp(ctx, "#9aa6b5", r, W * 0.06, 0, W * 0.62, v.s * 0.2, 0, 0.4);
        const body = rect(-W / 2, -H + lid, W, H - lid);
        const top = rect(-W / 2 - W * 0.05, -H, W * 1.1, lid);
        // It stands in front of the boughs, so they are knocked back first.
        fill(body, PAPER + "1)", 1);
        fill(top, PAPER + "1)", 1);
        fill(body, g.box, 0.9);
        wash(ctx, rect(W * 0.12, -H + lid, W * 0.38, H - lid), g.shade, r, 0.38, 0.5);
        fill(top, g.box, 0.95);
        wash(ctx, rect(-W / 2 - W * 0.05, -H + lid * 0.72, W * 1.1, lid * 0.5), g.shade, r, 0.4, 0.4);
        stamp(ctx, "#f7f3ea", r, -W * 0.24, -H * 0.5, W * 0.2, H * 0.3, 0.2, 0.3);
        // The ribbon, down the front and over the lid.
        const rw = W * 0.15;
        fill(rect(-rw / 2, -H, rw, H), g.ribbon, 0.95);
        wash(ctx, rect(rw * 0.1, -H, rw * 0.4, H), g.shade, r, 0.18, 0.3);
        // The bow: two loops and a knot.
        const bw = W * 0.26;
        const bh = lid * 1.15;
        for (const side of [-1, 1]) {
            const loop = [];
            for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2;
                const lx = Math.cos(a) * bw * 0.5 + bw * 0.5;
                const ly = Math.sin(a) * bh * 0.42 * (0.55 + 0.45 * (lx / bw));
                const tip = side * 0.45;
                loop.push([side * (lx * Math.cos(tip)), -H - bh * 0.35 - lx * 0.45 + ly]);
            }
            fill(loop, g.ribbon, 0.95);
            edge(loop, 0.42);
        }
        fill(rect(-rw * 0.45, -H - bh * 0.6, rw * 0.9, bh * 0.6), g.ribbon, 1);
        edge(rect(-rw * 0.45, -H - bh * 0.6, rw * 0.9, bh * 0.6), 0.4);
        edge(body);
        edge(top);
        ctx.restore();
    };
}
/** The star: its glow, a gold wash, and five points drawn round it in pencil. */
function starAt(o) {
    return (ctx, v, r) => {
        const [x, y0] = v.P(o.x, o.y);
        const R = v.s * 0.78;
        const y = y0 - R * 0.62;
        stamp(ctx, "#f1d684", r, x, y, R * 2.9, R * 2.9, 0, 0.3);
        stamp(ctx, "#ecc963", r, x, y, R * 1.7, R * 1.7, 1, 0.32);
        const tilt = -Math.PI / 2 + (r() - 0.5) * 0.16;
        const pts = [];
        for (let i = 0; i < 10; i++) {
            const a = tilt + (i * Math.PI) / 5;
            const rad = (i % 2 === 0 ? R : R * 0.43) * (0.96 + r() * 0.08);
            pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
        }
        const sharp = (alpha, colour) => {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = colour;
            ctx.beginPath();
            pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        };
        sharp(0.9, "#e3b84c");
        wash(ctx, pts, "#c99632", r, 0.3, 0.7);
        stamp(ctx, "#f6e6a8", r, x - R * 0.1, y - R * 0.08, R * 0.5, R * 0.5, 0, 0.55);
        for (let i = 0; i < 10; i++) {
            ink(ctx, [pts[i], pts[(i + 1) % 10]], r, { width: v.nib * 0.75, alpha: 0.5, smooth: false, grain: false });
        }
    };
}
export default function TreeCanvas({ plant }) {
    const { marks, bounds } = useMarks(plant);
    const box = useRef(null);
    const canvas = useRef(null);
    useEffect(() => {
        const wrap = box.current;
        const cv = canvas.current;
        if (!wrap || !cv)
            return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const started = performance.now();
        let done = 0;
        let raf = null;
        let view = null;
        // Fit the tree to the plate, standing on its bottom edge. A new size wipes the canvas,
        // so the marks already laid are laid again.
        const fit = () => {
            const cw = wrap.clientWidth;
            const ch = wrap.clientHeight;
            if (cw < 2 || ch < 2)
                return false;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const pw = Math.round(cw * dpr);
            const ph = Math.round(ch * dpr);
            if (view && cv.width === pw && cv.height === ph)
                return true;
            cv.width = pw;
            cv.height = ph;
            const ctx = cv.getContext("2d");
            if (!ctx)
                return false;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const rawW = Math.max(bounds.maxX - bounds.minX, 0.001);
            const rawH = Math.max(bounds.maxY - bounds.minY, 0.001);
            const pad = Math.max(rawW, rawH) * 0.05;
            const bw = rawW + pad * 2;
            const bh = rawH + pad * 2;
            const s = Math.min(cw / bw, ch / bh);
            const ox = (cw - bw * s) / 2 - (bounds.minX - pad) * s;
            const oy = ch - bh * s + (bounds.maxY + pad) * s;
            view = { P: (x, y) => [ox + x * s, oy - y * s], s, nib: Math.max(1.1, (Math.max(bw, bh) * s) / 300) };
            done = 0;
            return true;
        };
        const frame = (now) => {
            raf = null;
            const ctx = cv.getContext("2d");
            if (!fit() || !ctx || !view)
                return;
            const elapsed = still ? Infinity : now - started;
            const deadline = performance.now() + 7;
            while (done < marks.length && marks[done].t <= elapsed) {
                marks[done].paint(ctx, view, rng(plant.seed * 31 + done * 7919 + 11));
                done += 1;
                if ((done & 7) === 0 && performance.now() >= deadline)
                    break;
            }
            if (done < marks.length)
                raf = requestAnimationFrame(frame);
        };
        const wake = () => {
            if (raf === null)
                raf = requestAnimationFrame(frame);
        };
        wake();
        const ro = new ResizeObserver(wake);
        ro.observe(wrap);
        return () => {
            ro.disconnect();
            if (raf !== null)
                cancelAnimationFrame(raf);
        };
    }, [marks, bounds, plant.seed]);
    return (_jsx("div", { className: "fig tree", ref: box, role: "img", "aria-label": plant.name, children: _jsx("canvas", { ref: canvas }) }));
}
