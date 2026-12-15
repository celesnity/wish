import FloraFigure from "@/components/FloraFigure";
import Scene, { PageHead, Plate } from "@/components/Scene";
import Story from "@/components/Story";
import Wish from "./Wish";
import { LILIES, WISH } from "./lilies";

/* One chapter, set exactly as the one on Tết: the head, the words, then each
   lily with what it is and the rules that drew it. */
export default function Lilies() {
  return (
    <Story>
      <Scene id="lilies" label="Lilies">
        <div className="scene-story">
          <PageHead title="Lilies" rubric="One bunch, and a wish to go with it." />
          <Wish paragraphs={WISH} />
        </div>
        {LILIES.map((plant) => (
          <div key={plant.id}>
            <div className="scene-story">
              <p className="movement">
                <span className="movement-n">{plant.name}</span>
                <span className="movement-count">
                  {plant.latin}, the {plant.english}
                </span>
              </p>
              <p>{plant.note}</p>
            </div>
            <Plate
              caption={`${plant.name}, grown from these rules.`}
              system={{
                axiom: plant.axiom,
                rules: plant.rules,
                angle: plant.turtle.angle,
                steps: plant.steps,
              }}
            >
              {/* painted heavily: a bunch from the florist, not a pressed specimen */}
              <FloraFigure plant={plant} weight={1.5} />
            </Plate>
          </div>
        ))}
      </Scene>
    </Story>
  );
}
