"use client";

import { useEffect, useRef, useState } from "react";
import FloraFigure from "@/components/FloraFigure";
import Scene, { PageHead } from "@/components/Scene";
import Story from "@/components/Story";
import Wish from "@/wish-lilies/Wish";
import type { Flora } from "@/lib/flora";
import { grow } from "./sunflowers";
import { LETTER } from "./letter";

/** A birthday letter. The flowers under it wait for a wish before they grow. */
export default function Birthday() {
  const [bunch, setBunch] = useState<Flora | null>(null);
  const [wishes, setWishes] = useState(0);
  const figure = useRef<HTMLElement>(null);
  // The bunch opens up the space it needs, so bring it into view as it starts to grow.
  useEffect(() => {
    if (!wishes) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    figure.current?.scrollIntoView({ block: "end", behavior: still ? "auto" : "smooth" });
  }, [wishes]);
  const wish = () => {
    setBunch(grow());
    setWishes((n) => n + 1);
  };
  return (
    <Story>
      <Scene id="birthday" label={LETTER.title}>
        <div className="scene-story">
          <PageHead title={LETTER.title} rubric={LETTER.rubric} />
          <Wish paragraphs={LETTER.paragraphs} />
          <div className="signature">
            {LETTER.closing}
            <p>{LETTER.from}</p>
          </div>
        </div>
        <figure className={bunch ? "scene-figure" : "scene-figure is-waiting"} ref={figure}>
          {bunch && <FloraFigure key={wishes} plant={bunch} weight={1.4} />}
          <figcaption className="plate-caption" aria-live="polite">
            {bunch ? LETTER.planted : LETTER.waiting}
          </figcaption>
          <button type="button" className="wish-make" onClick={wish}>
            {bunch ? LETTER.again : LETTER.make}
          </button>
        </figure>
      </Scene>
    </Story>
  );
}
