import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import FloraFigure from "../components/FloraFigure.js";
import Scene, { PageHead, Plate } from "../components/Scene.js";
import Story from "../components/Story.js";
import WhenReached from "./WhenReached.js";
import Wish from "./Wish.js";
import { personalLily, WISH } from "./lilies.js";
export default function Lilies() {
    const [plant] = useState(personalLily);
    return (_jsx(Story, { children: _jsxs(Scene, { id: "lilies", label: "A little garden, just for you", children: [_jsxs("div", { className: "scene-story", children: [_jsx(PageHead, { title: "A little garden, just for you", rubric: "With our warmest wishes for your recovery." }), _jsx(Wish, { paragraphs: WISH }), _jsxs("div", { className: "signature", children: ["With our warmest regards and heartfelt wishes for a speedy recovery,", _jsxs("p", { children: ["Eric & Bill", _jsx("br", {}), "and everyone at Celesnity"] })] })] }), _jsx(Plate, { caption: plant.note, children: _jsx(WhenReached, { label: plant.name, children: _jsx(FloraFigure, { plant: plant, weight: 1.5 }) }) })] }) }));
}
