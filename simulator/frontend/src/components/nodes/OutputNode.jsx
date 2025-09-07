import { Handle, Position } from "@xyflow/react";
import { useUpdateNodeInternals } from "@xyflow/react";
import { useEffect } from "react";

export default function OutputNode({ id, data, style }) {
  const hasSensors = Boolean(data.sensors?.length);
  const hasFails = Boolean(data.fails?.length);
  const inputs = data.inputs || 1;

  const updateNodeInternals = useUpdateNodeInternals();

  useEffect(() => {
    updateNodeInternals(id);
  }, [data.inputs, id, updateNodeInternals]);

  return (
    <div
      style={{
        ...style,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "10px",
        minWidth: "120px",
        borderRadius: "8px",
        backgroundColor: "#fce4ec",
        boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
        color: "#222",
        fontSize: "0.85rem",
        textAlign: "center",
      }}
    >
      {/* Node title */}
      <strong style={{ fontSize: "1rem", marginBottom: "4px" }}>
        {data.name}
      </strong>

      {/* Element badge */}
      <div
        style={{
          marginBottom: "6px",
          padding: "2px 6px",
          backgroundColor: "#f06292",
          borderRadius: "12px",
          fontSize: "0.75rem",
          fontWeight: 500,
        }}
      >
        Element: {data.element_type || "Void"}
      </div>

      {/* Sensor / Fail indicators */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "4px" }}>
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

      {/* Input handles */}
      {Array.from({ length: inputs }, (_, i) => (
        <Handle
          key={`in-${i}`}
          type="target"
          position={Position.Left}
          id={`in-${i}`}
          style={{
            top: `${((i + 1) / (inputs + 1)) * 100}%`,
            background: "#555",
          }}
        />
      ))}
    </div>
  );
}
