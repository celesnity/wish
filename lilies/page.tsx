import { useState } from "react";
import FloraFigure from "@/components/FloraFigure";
import Scene, { PageHead, Plate } from "@/components/Scene";
import Story from "@/components/Story";
import WhenReached from "./WhenReached";
import Wish from "./Wish";
import { personalLily, WISH } from "./lilies";

export default function Lilies() {
  const [plant] = useState(personalLily);
  return (
    <Story>
      <Scene id="lilies" label="A little garden, just for you">
        <div className="scene-story">
          <PageHead
            title="A little garden, just for you"
            rubric="With our warmest wishes for your recovery."
          />
          <Wish paragraphs={WISH} />
          <div className="signature">
            With our warmest regards and heartfelt wishes for a speedy recovery,
            <p>Eric &amp; Bill<br />and everyone at Celesnity</p>
          </div>
        </div>
        <Plate caption={plant.note}>
          <WhenReached label={plant.name}>
            <FloraFigure plant={plant} weight={1.5} />
          </WhenReached>
        </Plate>
      </Scene>
    </Story>
  );
}
