import { Handle, Position, useUpdateNodeInternals } from "@xyflow/react";
import { useEffect } from "react";

export default function QueueNode({ id, data, style }) {
  const hasSensors = Boolean(data.sensors?.length);
  const hasFails = Boolean(data.fails?.length);
  const inputs = data.inputs || 1;
  const outputs = data.outputs || 1;
  const identifier = data.identifier || "X";

  const updateNodeInternals = useUpdateNodeInternals();

  useEffect(() => {
    updateNodeInternals(id);
  }, [data.inputs, data.outputs, id, updateNodeInternals]);

  // Common handle style
  const baseHandleStyle = {
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    border: "2px solid #fdd835",
    background: "#986d00ff",
    boxShadow: "0 0 8px #fdd835aa",
    cursor: "crosshair",
  };

  return (
    <div
      style={{
        ...style,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "12px",
        minWidth: "150px",
        borderRadius: "10px",
        background: "linear-gradient(145deg, #1c1c1c, #262626)",
        border: "1px solid #3a3a3a",
        boxShadow: "0 0 6px rgba(255, 215, 64, 0.15)",
        color: "#e0e0e0",
        fontSize: "0.85rem",
        textAlign: "center",
        position: "relative",
      }}
    >
      {/* Identifier in top-right */}
      <div
        style={{
          position: "absolute",
          top: "6px",
          right: "8px",
          fontSize: "0.7rem",
          fontWeight: "bold",
          color: "#fdd835",
          backgroundColor: "rgba(253, 216, 53, 0.1)",
          padding: "2px 6px",
          borderRadius: "6px",
          border: "1px solid #fdd83555",
        }}
      >
        {identifier}
      </div>

      {/* Node title */}
      <strong
        style={{
          fontSize: "1rem",
          marginBottom: "6px",
          color: "#fdd835",
          letterSpacing: "0.5px",
        }}
      >
        {data.name || "Queue"}
      </strong>

      {/* Element badge */}
      <div
        style={{
          marginBottom: "6px",
          padding: "3px 8px",
          backgroundColor: "#fbc02d",
          borderRadius: "12px",
          fontSize: "0.75rem",
          fontWeight: 500,
          color: "#000",
        }}
      >
        Element: {data.element_type || "Void"}
      </div>

      {/* Strategy */}
      {data.strategy && (
        <div style={{ fontSize: "0.75rem", color: "#bdbdbd", marginBottom: "6px" }}>
          Strategy: {data.strategy}
        </div>
      )}

      {/* Capacity display */}
      <div style={{ fontSize: "0.85rem", color: "#e0e0e0", marginBottom: "6px" }}>
        {data.limited === false ? "∞" : data.capacity}
      </div>

      {/* Sensor / Fail indicators */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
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

      {/* Input handles */}
      {Array.from({ length: inputs }, (_, i) => (
        <Handle
          key={`in-${i}`}
          type="target"
          position={Position.Left}
          id={`in-${i}`}
          style={{
            ...baseHandleStyle,
            left: "-5px", // push outside border
            top: `${((i + 1) / (inputs + 1)) * 100}%`,
          }}
        />
      ))}

      {/* Output handles */}
      {Array.from({ length: outputs }, (_, i) => (
        <Handle
          key={`out-${i}`}
          type="source"
          position={Position.Right}
          id={`out-${i}`}
          style={{
            ...baseHandleStyle,
            right: "-7px", // push outside border
            top: `${((i + 1) / (outputs + 1)) * 100}%`,
          }}
        />
      ))}
    </div>
  );
}
