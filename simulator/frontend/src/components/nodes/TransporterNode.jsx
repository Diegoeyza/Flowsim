import { Handle, Position, useUpdateNodeInternals } from "@xyflow/react";
import { useEffect } from "react";

export default function TransporterNode({ id, data, style }) {
  const hasSensors = Boolean(data.sensors?.length);
  const hasFails = Boolean(data.fails?.length);
  const identifier = data.identifier || "X";
  const updateNodeInternals = useUpdateNodeInternals();

  useEffect(() => {
    updateNodeInternals(id);
  }, [data.inputs, data.outputs, id, updateNodeInternals]);

  // Purple handle style
  const baseHandleStyle = {
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    border: "2px solid #9c27b0",
    background: "#4a148c",
    boxShadow: "0 0 8px #9c27b0aa",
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
        boxShadow: "0 0 6px rgba(156, 39, 176, 0.15)",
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
          color: "#9c27b0",
          backgroundColor: "rgba(156, 39, 176, 0.1)",
          padding: "2px 6px",
          borderRadius: "6px",
          border: "1px solid #9c27b055",
        }}
      >
        {identifier}
      </div>

      {/* Node title */}
      <strong
        style={{
          fontSize: "1rem",
          marginBottom: "6px",
          color: "#9c27b0",
          letterSpacing: "0.5px",
        }}
      >
        {data.name || "Transporter"}
      </strong>

      {/* Element badge */}
      <div
        style={{
          marginBottom: "6px",
          padding: "3px 8px",
          backgroundColor: "#8e24aa",
          borderRadius: "12px",
          fontSize: "0.75rem",
          fontWeight: 500,
          color: "#fff",
        }}
      >
        Element: {data.element_type || "Void"}
      </div>

      {/* Mode */}
      {data.mode && (
        <div style={{ fontSize: "0.8rem", color: "#bdbdbd", marginBottom: "4px" }}>
          Mode: {data.mode}
        </div>
      )}

      {/* Travel time distribution */}
      {data.travel_time_distribution && (
        <div style={{ fontSize: "0.75rem", color: "#9e9e9e", marginBottom: "6px" }}>
          {data.travel_time_distribution}
        </div>
      )}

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

      {/* Input handle */}
      <Handle
        type="target"
        id={'in-0'}
        position={Position.Left}
        style={{ ...baseHandleStyle, left: "-5px", top: "50%" }}
      />

      {/* Output handle */}
      <Handle
        type="source"
        id={'out-0'}
        position={Position.Right}
        style={{ ...baseHandleStyle, right: "-7px", top: "50%" }}
      />
    </div>
  );
}
