import { Handle, Position, useUpdateNodeInternals } from "@xyflow/react";
import { useEffect, useRef, useState } from "react";

export default function ConsumerTransformerNode({ id, data, style }) {
  const nodeRef = useRef(null);
  const updateNodeInternals = useUpdateNodeInternals();

  const inputs = data.inputs || 1;
  const outputs = data.outputs || 1;
  const inElements = data.input_elements || [];
  const outElements = data.output_elements || [];
  const hasSensors = Boolean(data.sensors?.length);
  const hasFails = Boolean(data.fails?.length);
  const identifier = data.identifier || "X";

  const [nodeHeight, setNodeHeight] = useState(100);

  useEffect(() => {
    const baseHeight = 60; // header + padding
    const rowHeight = 30;  // height per input/output row
    setNodeHeight(baseHeight + Math.max(inputs, outputs) * rowHeight);
  }, [inputs, outputs]);

  useEffect(() => {
    updateNodeInternals(id);
  }, [inputs, outputs, data.input_elements, data.output_elements, id, updateNodeInternals]);

  // Red handle style
  const baseHandleStyle = {
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    border: "2px solid #f44336",
    background: "#b71c1c",
    boxShadow: "0 0 8px #f44336aa",
    cursor: "crosshair",
    position: "absolute",
  };

  return (
    <div
      ref={nodeRef}
      style={{
        ...style,
        display: "flex",
        flexDirection: "row",
        minWidth: "280px",
        height: `${nodeHeight}px`,
        borderRadius: "10px",
        background: "linear-gradient(145deg, #1c1c1c, #262626)",
        boxShadow: "0 0 6px rgba(244, 67, 54, 0.15)",
        color: "#e0e0e0",
        fontSize: "0.85rem",
        position: "relative",
        padding: "12px",
      }}
    >
      {/* Identifier top-right */}
      <div
        style={{
          position: "absolute",
          top: "6px",
          right: "8px",
          fontSize: "0.7rem",
          fontWeight: "bold",
          color: "#f44336",
          backgroundColor: "rgba(244, 67, 54, 0.1)",
          padding: "2px 6px",
          borderRadius: "6px",
          border: "1px solid #f4433655",
          zIndex: 10,
        }}
      >
        {identifier}
      </div>

      {/* Inputs column */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-start", flex: "0 0 100px", position: "relative" }}>
        {Array.from({ length: inputs }, (_, i) => (
          <div key={`in-row-${i}`} style={{ position: "relative", height: "100%" }}>
            <Handle
              type="target"
              position={Position.Left}
              id={`in-${id}-${i}`}
              style={{
                ...baseHandleStyle,
                left: "-26px",
                top: `${((i + 1) / (inputs + 1)) * 100}%`,
                transform: "translateY(-50%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: `${((i + 1) / (inputs + 1)) * 100}%`,
                transform: "translateY(-50%)",
                paddingLeft: "6px",
                fontSize: "0.75rem",
                color: "#e0e0e0",
              }}
            >
              {inElements[i]?.element || `In ${i + 1}`}
            </div>
          </div>
        ))}
      </div>

      {/* Center column */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 10px" }}>
        <strong style={{ fontSize: "1rem", marginBottom: "4px", color: "#f44336" }}>{data.name}</strong>
        <strong style={{ fontSize: "0.9rem", marginBottom: "8px", color: "#ef9a9a" }}>Variant: {data.variant}</strong>

        {data.time_distribution && (
          <div style={{ fontSize: "0.75rem", color: "#bdbdbd", marginBottom: "8px" }}>
            {data.time_distribution}
          </div>
        )}

        <div style={{ display: "flex", gap: "6px", marginTop: "6px" }}>
          {hasSensors && (
            <div
              title="Has Sensors"
              style={{
                width: "12px",
                height: "12px",
                backgroundColor: "#ffb300",
                borderRadius: "50%",
                boxShadow: "0 0 6px #ffb30077",
              }}
            />
          )}
          {hasFails && (
            <div
              title="Has Fails"
              style={{
                width: "12px",
                height: "12px",
                backgroundColor: "#e53935",
                borderRadius: "50%",
                boxShadow: "0 0 6px #e5393577",
              }}
            />
          )}
        </div>
      </div>

      {/* Outputs column */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-start", flex: "0 0 100px", position: "relative" }}>
        {Array.from({ length: outputs }, (_, i) => (
          <div key={`out-row-${i}`} style={{ position: "relative", height: "100%" }}>
            <Handle
              type="source"
              position={Position.Right}
              id={`out-${id}-${i}`}
              style={{
                ...baseHandleStyle,
                right: "-26px",
                top: `${((i + 1) / (outputs + 1)) * 100}%`,
                transform: "translateY(-50%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: `${((i + 1) / (outputs + 1)) * 100}%`,
                transform: "translateY(-50%)",
                right: "6px",
                fontSize: "0.75rem",
                color: "#e0e0e0",
                textAlign: "right",
              }}
            >
              {outElements[i]?.element || `Out ${i + 1}`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
