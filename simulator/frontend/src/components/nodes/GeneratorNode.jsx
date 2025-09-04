import { Handle, Position } from "@xyflow/react";
import { nodeStyle } from "../flow/nodeStyle";

export default function GeneratorNode({ data }) {
  // data should have element and ammountDisplay
  const element = data.element || "Void";
  const ammountDisplay = data.ammountDisplay ?? "∞";

  return (
    <div style={nodeStyle("Generator")}>
      <strong>{element}</strong>
      <div style={{ fontSize: "0.8rem", color: "#333" }}>
        {ammountDisplay}
      </div>

      {/* output only */}
      <Handle
        type="source"
        position={Position.Right}
        id="out"
        style={{ background: "#555" }}
      />
    </div>
  );
}
