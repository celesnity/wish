import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import FloraFigure from "../components/FloraFigure.js";
import Scene, { PageHead, Plate } from "../components/Scene.js";
import Story from "../components/Story.js";
import Wish from "./Wish.js";
import { LILIES, WISH } from "./lilies.js";
/* One chapter, set exactly as the one on Tết: the head, the words, then each
   lily with what it is and the rules that drew it. */
export default function Lilies() {
    return (_jsx(Story, { children: _jsxs(Scene, { id: "lilies", label: "Lilies", children: [_jsxs("div", { className: "scene-story", children: [_jsx(PageHead, { title: "Lilies", rubric: "One bunch, and a wish to go with it." }), _jsx(Wish, { paragraphs: WISH })] }), LILIES.map((plant) => (_jsxs("div", { children: [_jsxs("div", { className: "scene-story", children: [_jsxs("p", { className: "movement", children: [_jsx("span", { className: "movement-n", children: plant.name }), _jsxs("span", { className: "movement-count", children: [plant.latin, ", the ", plant.english] })] }), _jsx("p", { children: plant.note })] }), _jsx(Plate, { caption: `${plant.name}, grown from these rules.`, system: {
                                axiom: plant.axiom,
                                rules: plant.rules,
                                angle: plant.turtle.angle,
                                steps: plant.steps,
                            }, children: _jsx(FloraFigure, { plant: plant, weight: 1.5 }) })] }, plant.id)))] }) }));
}
