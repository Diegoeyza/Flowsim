import { Handle, Position } from "@xyflow/react";
import { useUpdateNodeInternals } from "@xyflow/react";
import { useEffect } from "react";

export default function QueueNode({ id, data, style }) {
  const hasSensors = Boolean(data.sensors?.length);
  const hasFails = Boolean(data.fails?.length);
  const inputs = data.inputs || 1;
  const outputs = data.outputs || 1;

  const updateNodeInternals = useUpdateNodeInternals();

  useEffect(() => {
    updateNodeInternals(id);
  }, [data.inputs, data.outputs, id, updateNodeInternals]);

  return (
    <div
      style={{
        ...style,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "10px",
        minWidth: "140px",
        borderRadius: "8px",
        backgroundColor: "#fff8e1",
        boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
        color: "#222",
        fontSize: "0.85rem",
        textAlign: "center",
      }}
    >
      {/* Node title */}
      <strong style={{ fontSize: "1rem", marginBottom: "4px" }}>{data.name}</strong>

      {/* Element badge */}
      <div
        style={{
          marginBottom: "6px",
          padding: "2px 6px",
          backgroundColor: "#ffd54f",
          borderRadius: "12px",
          fontSize: "0.75rem",
          fontWeight: 500,
        }}
      >
        Element: {data.element_type || "Void"}
      </div>

      {/* Strategy */}
      {data.strategy && (
        <div style={{ fontSize: "0.7rem", color: "#555", marginBottom: "4px" }}>
          Strategy: {data.strategy}
        </div>
      )}

      {/* Capacity display */}
      <div style={{ fontSize: "0.8rem", color: "#333", marginBottom: "4px" }}>
        {data.limited === false ? "∞" : data.capacity}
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

      {/* Output handles */}
      {Array.from({ length: outputs }, (_, i) => (
        <Handle
          key={`out-${i}`}
          type="source"
          position={Position.Right}
          id={`out-${i}`}
          style={{
            top: `${((i + 1) / (outputs + 1)) * 100}%`,
            background: "#555",
          }}
        />
      ))}
    </div>
  );
}
