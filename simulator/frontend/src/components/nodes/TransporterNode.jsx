import { Handle, Position } from "@xyflow/react";
import { useUpdateNodeInternals } from "@xyflow/react";
import { useEffect } from "react";

export default function TransporterNode({ id, data, style }) {
  const hasSensors = Boolean(data.sensors?.length);
  const hasFails = Boolean(data.fails?.length);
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
        backgroundColor: "#e1f5fe",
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
          backgroundColor: "#4fc3f7",
          borderRadius: "12px",
          fontSize: "0.75rem",
          fontWeight: 500,
        }}
      >
        Element: {data.element_type || "Void"}
      </div>

      {/* Mode */}
      {data.mode && (
        <div style={{ fontSize: "0.8rem", color: "#333", marginBottom: "2px" }}>
          Mode: {data.mode}
        </div>
      )}

      {/* Travel time distribution */}
      {data.travel_time_distribution && (
        <div style={{ fontSize: "0.7rem", color: "#555", marginBottom: "4px" }}>
          {data.travel_time_distribution}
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

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: "50%", transform: "translateY(-50%)", background: "#555" }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ top: "50%", transform: "translateY(-50%)", background: "#555" }}
      />
    </div>
  );
}
