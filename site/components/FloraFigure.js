import { jsx as _jsx } from "react/jsx-runtime";
import { useMemo } from "react";
import PlantCanvas from "./PlantCanvas.js";
import { interpret } from "../lib/lsystem.js";
import { growFlora } from "../lib/flora.js";
/** Grow one named plant from its own rules. */
export function useFlora(plant, seed = plant.seed) {
    return useMemo(() => {
        const grown = growFlora(plant, seed);
        return interpret(grown.word, {
            step: 1,
            budget: 12_000,
            seed: grown.seed,
            ...plant.turtle,
        });
    }, [plant, seed]);
}
export default function FloraFigure({ plant, seed = plant.seed, weight = 1, padding, anchor = "bottom", }) {
    const drawing = useFlora(plant, seed);
    return (_jsx(PlantCanvas, { drawing: drawing, roughness: 1.1, merge: true, anchor: anchor, padding: padding, seed: seed, weight: weight, flower: plant.flower, petals: plant.petals, heartScale: plant.heartScale, rings: plant.rings, stemColour: plant.stemColour, title: plant.name }));
}
