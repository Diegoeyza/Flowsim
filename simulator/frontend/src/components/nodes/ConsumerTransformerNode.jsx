import { Handle, Position } from "@xyflow/react";
import { useUpdateNodeInternals } from "@xyflow/react";
import { useEffect } from "react";

export default function ConsumerTransformerNode({ id, data, style }) {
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
        backgroundColor: "#f3e5f5",
        boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
        color: "#222",
        fontSize: "0.85rem",
        textAlign: "center",
      }}
    >
      <strong style={{ fontSize: "1rem", marginBottom: "4px" }}>{data.name}</strong>
      <strong style={{ fontSize: "1rem", marginBottom: "4px" }}>Variant: {data.variant}</strong>

      <div
        style={{
          marginBottom: "4px",
          padding: "2px 6px",
          backgroundColor: "#ba68c8",
          borderRadius: "12px",
          fontSize: "0.75rem",
          fontWeight: 500,
        }}
      >
        Element: {data.element_type || "Void"}
      </div>

      <div style={{ fontSize: "0.8rem", color: "#333", marginBottom: "2px" }}>
        Output: {data.element_output_type || "Void"}
      </div>

      {data.time_distribution && (
        <div style={{ fontSize: "0.7rem", color: "#555", marginBottom: "4px" }}>
          {data.time_distribution}
        </div>
      )}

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
          style={{ top: `${((i + 1) / (inputs + 1)) * 100}%`, background: "#555" }}
        />
      ))}

      {/* Output handles */}
      {Array.from({ length: outputs }, (_, i) => (
        <Handle
          key={`out-${i}`}
          type="source"
          position={Position.Right}
          id={`out-${i}`}
          style={{ top: `${((i + 1) / (outputs + 1)) * 100}%`, background: "#555" }}
        />
      ))}
    </div>
  );
}
