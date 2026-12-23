import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import FloraFigure from "../components/FloraFigure.js";
import Scene, { PageHead, Plate } from "../components/Scene.js";
import Story from "../components/Story.js";
import WhenReached from "./WhenReached.js";
import TreeCanvas from "./TreeCanvas.js";
import Wish from "./Wish.js";
import { readCard } from "./card.js";
import { personalLily, WISH } from "./lilies.js";
import { personalTree } from "./tree.js";
export default function Lilies() {
    const [card] = useState(readCard);
    const isTree = card?.plant === "tree";
    const [plant] = useState(isTree ? personalTree : personalLily);
    const title = card?.title ?? "A little garden, just for you";
    return (_jsx(Story, { children: _jsxs(Scene, { id: "lilies", label: title, children: [_jsxs("div", { className: "scene-story", children: [_jsx(PageHead, { title: title, rubric: card?.subtitle ?? "With our warmest wishes for your recovery." }), _jsx(Wish, { paragraphs: card?.paragraphs ?? WISH }), card ? (_jsxs("div", { className: "signature", children: [card.closing[0], _jsx("p", { children: card.closing.slice(1).map((line, i) => (_jsxs("span", { children: [i > 0 && _jsx("br", {}), line] }, i))) })] })) : (_jsxs("div", { className: "signature", children: ["With our warmest regards and heartfelt wishes for a speedy recovery,", _jsxs("p", { children: ["Eric & Bill", _jsx("br", {}), "and everyone at Celesnity"] })] }))] }), _jsx(Plate, { caption: card?.caption ?? plant.note, children: _jsx(WhenReached, { label: plant.name, children: isTree ? _jsx(TreeCanvas, { plant: plant }) : _jsx(FloraFigure, { plant: plant, weight: 1.5 }) }) })] }) }));
}
