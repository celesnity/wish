import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import FloraFigure from "../components/FloraFigure.js";
import Scene, { PageHead } from "../components/Scene.js";
import Story from "../components/Story.js";
import Wish from "../wish-lilies/Wish.js";
import { grow } from "./sunflowers.js";
import { LETTER } from "./letter.js";
/** A birthday letter. The flowers under it wait for a wish before they grow. */
export default function Birthday() {
    const [bunch, setBunch] = useState(null);
    const [wishes, setWishes] = useState(0);
    const figure = useRef(null);
    // The bunch opens up the space it needs, so bring it into view as it starts to grow.
    useEffect(() => {
        if (!wishes)
            return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        figure.current?.scrollIntoView({ block: "end", behavior: still ? "auto" : "smooth" });
    }, [wishes]);
    const wish = () => {
        setBunch(grow());
        setWishes((n) => n + 1);
    };
    return (_jsx(Story, { children: _jsxs(Scene, { id: "birthday", label: LETTER.title, children: [_jsxs("div", { className: "scene-story", children: [_jsx(PageHead, { title: LETTER.title, rubric: LETTER.rubric }), _jsx(Wish, { paragraphs: LETTER.paragraphs }), _jsxs("div", { className: "signature", children: [LETTER.closing, _jsx("p", { children: LETTER.from })] })] }), _jsxs("figure", { className: bunch ? "scene-figure" : "scene-figure is-waiting", ref: figure, children: [bunch && _jsx(FloraFigure, { plant: bunch, weight: 1.4 }, wishes), _jsx("figcaption", { className: "plate-caption", "aria-live": "polite", children: bunch ? LETTER.planted : LETTER.waiting }), _jsx("button", { type: "button", className: "wish-make", onClick: wish, children: bunch ? LETTER.again : LETTER.make })] })] }) }));
}
