import { Handle, Position } from "@xyflow/react";

export default function GeneratorNode({ data }) {
  // console.log(data)
  const element = data.element || "Void";
  const distribution = data.distribution || "uniform";
  const onDemand = data.on_demand || false;
  const ammountDisplay = data.ammountDisplay ?? "∞";
  const hasSensors = Boolean(data.sensors?.length);
  const hasFails = Boolean(data.fails?.length);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "10px",
        minWidth: "140px",
        borderRadius: "8px",
        backgroundColor: "#e8f5e9",
        boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
        color: "#222",
        fontSize: "0.85rem",
        textAlign: "center",
        position: "relative",
      }}
    >
      {/* Node title */}
      <strong style={{ fontSize: "1rem", marginBottom: "4px" }}>Generator</strong>

      {/* Element badge */}
      <div
        style={{
          marginBottom: "6px",
          padding: "2px 6px",
          backgroundColor: "#81c784",
          borderRadius: "12px",
          fontSize: "0.75rem",
          fontWeight: 500,
        }}
      >
        Element: {element}
      </div>

      {/* Amount */}
      <div style={{ fontSize: "0.8rem", color: "#333", marginBottom: "4px" }}>
        {ammountDisplay}
      </div>

      {/* Distribution */}
      {!onDemand &&(
      <div style={{ fontSize: "0.75rem", color: "#555", marginBottom: "4px" }}>
        Distribution: {distribution}
      </div>
      )}

      {onDemand &&(
      <div style={{ fontSize: "0.75rem", color: "#555", marginBottom: "4px" }}>
        On Demand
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

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="out"
        style={{ background: "#555" }}
      />
    </div>
  );
}
