import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** One page of the book. */
export default function Scene({ id, label, children, }) {
    return (_jsx("section", { className: "scene", id: id, "data-label": label, "aria-label": label, children: _jsx("div", { className: "scene-inner", children: children }) }));
}
/**
 * The head of a page: a hair rule, the title, and a line of summary beneath.
 * No number — the folio at the foot says which page you are on.
 */
export function PageHead({ title, rubric, }) {
    return (_jsxs("header", { className: "page-head", children: [_jsx("h2", { className: "page-title", children: title }), rubric && _jsx("p", { className: "page-rubric", children: rubric })] }));
}
/**
 * A plate: the drawing, its numbered caption, and the system that made it.
 *
 * The rules are printed under every figure on purpose. A picture of a plant
 * is worth very little here; what is worth something is the half-dozen
 * symbols it came from, and a reader should never have to take those on
 * trust or go hunting for them.
 */
export function Plate({ n, caption, system, children, }) {
    return (_jsxs("figure", { className: "scene-figure", children: [children, (caption || system) && (_jsxs("figcaption", { className: "plate-caption", children: [caption && (_jsxs("span", { className: "plate-said", children: [n !== undefined && (_jsxs("span", { className: "plate-num", children: ["Fig.\u00A0", n] })), caption] })), system && (_jsxs("span", { className: "plate-system", children: [`ω : ${system.axiom}`, system.rules ? `\n${system.rules}` : "", system.angle !== undefined || system.steps !== undefined
                                ? `\n${[
                                    system.angle !== undefined ? `δ = ${system.angle}°` : "",
                                    system.steps !== undefined ? `n = ${system.steps}` : "",
                                ]
                                    .filter(Boolean)
                                    .join(",  ")}`
                                : ""] }))] }))] }));
}
/** A printer's flower, used to break a page without starting a new one. */
export function Fleuron() {
    return (_jsx("p", { className: "fleuron", "aria-hidden": true, children: "\u2767" }));
}
