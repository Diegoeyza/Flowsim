import { Handle, Position } from "@xyflow/react";
import { useUpdateNodeInternals } from "@xyflow/react";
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

  const [nodeHeight, setNodeHeight] = useState(100);

  useEffect(() => {
    // dynamically set node height based on max(inputs, outputs)
    const baseHeight = 60; // header + padding
    const rowHeight = 30;  // height per input/output row
    setNodeHeight(baseHeight + Math.max(inputs, outputs) * rowHeight);
  }, [inputs, outputs]);

  useEffect(() => {
    updateNodeInternals(id);
  }, [inputs, outputs, data.input_elements, data.output_elements, id, updateNodeInternals]);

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
        backgroundColor: "#f3e5f5",
        boxShadow: "0 3px 8px rgba(0,0,0,0.15)",
        color: "#222",
        fontSize: "0.85rem",
        position: "relative",
        padding: "10px",
      }}
    >
      {/* Inputs column */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          flex: "0 0 100px",
          position: "relative",
        }}
      >
        {Array.from({ length: inputs }, (_, i) => (
          <div key={`in-row-${i}`} style={{ position: "relative", height: "100%" }}>
            <Handle
              type="target"
              position={Position.Left}
              id={`in-${id}-${i}`}
              style={{
                top: `${((i + 1) / (inputs + 1)) * 100}%`,
                background: "#555",
                position: "absolute",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: `${((i + 1) / (inputs + 1)) * 100}%`,
                transform: "translateY(-50%)",
                paddingLeft: "12px",
                fontSize: "0.75rem",
                color: "#333",
              }}
            >
              {inElements[i]?.element || `In ${i + 1}`}
            </div>
          </div>
        ))}
      </div>

      {/* Center column */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 10px",
        }}
      >
        <strong style={{ fontSize: "1rem", marginBottom: "4px" }}>{data.name}</strong>
        <strong style={{ fontSize: "0.9rem", marginBottom: "8px", color: "#444" }}>
          Variant: {data.variant}
        </strong>

        {data.time_distribution && (
          <div style={{ fontSize: "0.7rem", color: "#666", marginBottom: "8px" }}>
            {data.time_distribution}
          </div>
        )}

        <div style={{ display: "flex", gap: "6px", marginTop: "6px" }}>
          {hasSensors && (
            <div
              title="Has Sensors"
              style={{
                width: "10px",
                height: "10px",
                backgroundColor: "#ffb300",
                borderRadius: "50%",
              }}
            />
          )}
          {hasFails && (
            <div
              title="Has Fails"
              style={{
                width: "10px",
                height: "10px",
                backgroundColor: "#e53935",
                borderRadius: "50%",
              }}
            />
          )}
        </div>
      </div>

      {/* Outputs column */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          flex: "0 0 100px",
          position: "relative",
        }}
      >
        {Array.from({ length: outputs }, (_, i) => (
          <div key={`out-row-${i}`} style={{ position: "relative", height: "100%" }}>
            <Handle
              type="source"
              position={Position.Right}
              id={`out-${id}-${i}`}
              style={{
                top: `${((i + 1) / (outputs + 1)) * 100}%`,
                background: "#555",
                position: "absolute",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: `${((i + 1) / (outputs + 1)) * 100}%`,
                transform: "translateY(-50%)",
                right: "12px",
                fontSize: "0.75rem",
                color: "#333",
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
