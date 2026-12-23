import { useState } from "react";
import FloraFigure from "@/components/FloraFigure";
import Scene, { PageHead, Plate } from "@/components/Scene";
import Story from "@/components/Story";
import WhenReached from "./WhenReached";
import TreeCanvas from "./TreeCanvas";
import Wish from "./Wish";
import { readCard } from "./card";
import { personalLily, WISH } from "./lilies";
import { personalTree } from "./tree";

export default function Lilies() {
  const [card] = useState(readCard);
  const isTree = card?.plant === "tree";
  const [plant] = useState(isTree ? personalTree : personalLily);
  const title = card?.title ?? "A little garden, just for you";
  return (
    <Story>
      <Scene id="lilies" label={title}>
        <div className="scene-story">
          <PageHead
            title={title}
            rubric={card?.subtitle ?? "With our warmest wishes for your recovery."}
          />
          <Wish paragraphs={card?.paragraphs ?? WISH} />
          {card ? (
            <div className="signature">
              {card.closing[0]}
              <p>
                {card.closing.slice(1).map((line, i) => (
                  <span key={i}>
                    {i > 0 && <br />}
                    {line}
                  </span>
                ))}
              </p>
            </div>
          ) : (
            <div className="signature">
              With our warmest regards and heartfelt wishes for a speedy recovery,
              <p>Eric &amp; Bill<br />and everyone at Celesnity</p>
            </div>
          )}
        </div>
        <Plate caption={card?.caption ?? plant.note}>
          <WhenReached label={plant.name}>
            {isTree ? <TreeCanvas plant={plant} /> : <FloraFigure plant={plant} weight={1.5} />}
          </WhenReached>
        </Plate>
      </Scene>
    </Story>
  );
}
