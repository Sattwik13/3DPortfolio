import { StructureFlowCollection } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";

export function Scene() {
  return (
    <div className="shader-frame">
      <StructureFlowCollection
        variant="dimensional-field"
        hue={39}
        saturation={1.16}
        brightness={1.05}
      />
    </div>
  );
}
