import { Handle, Position } from "@xyflow/react";

export default function GeneratorNode({ data }) {
  const element = data.element || "Void";
  const distribution = data.distribution || "uniform";
  const onDemand = data.on_demand || false;
  const ammountDisplay = data.ammountDisplay ?? "∞";
  const hasSensors = Boolean(data.sensors?.length);
  const hasFails = Boolean(data.fails?.length);
  const identifier = data.identifier || "X";
  console.log(data)

  // Common handle style
  const baseHandleStyle = {
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    border: "2px solid #00e676",
    background: "#1b5e20",
    boxShadow: "0 0 8px #00e676aa",
    cursor: "crosshair",
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "12px",
        minWidth: "150px",
        borderRadius: "10px",
        background: "linear-gradient(145deg, #1c1c1c, #262626)",
        border: "1px solid #3a3a3a",
        boxShadow: "0 0 6px rgba(0, 255, 150, 0.15)",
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
          color: "#00e676",
          backgroundColor: "rgba(0, 230, 118, 0.1)",
          padding: "2px 6px",
          borderRadius: "6px",
          border: "1px solid #00e67655",
        }}
      >
        {identifier}
      </div>

      {/* Node title */}
      <strong
        style={{
          fontSize: "1rem",
          marginBottom: "6px",
          color: "#00e676",
          letterSpacing: "0.5px",
        }}
      >
        {data.name || "Generator"}
      </strong>

      {/* Element badge */}
      <div
        style={{
          marginBottom: "6px",
          padding: "3px 8px",
          backgroundColor: "#2e7d32",
          borderRadius: "12px",
          fontSize: "0.75rem",
          fontWeight: 500,
          color: "#fff",
        }}
      >
        Element: {element}
      </div>

      {/* Amount */}
      <div
        style={{
          fontSize: "0.85rem",
          color: "#bdbdbd",
          marginBottom: "4px",
        }}
      >
        {ammountDisplay}
      </div>

      {/* Distribution / On Demand */}
      {!onDemand && (
        <div style={{ fontSize: "0.75rem", color: "#9e9e9e", marginBottom: "6px" }}>
          Distribution: {distribution}
        </div>
      )}
      {onDemand && (
        <div style={{ fontSize: "0.75rem", color: "#9e9e9e", marginBottom: "6px" }}>
          On Demand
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

      {/* Output handle (pushed outside border) */}
      <Handle
        type="source"
        position={Position.Right}
        id="out-0"
        style={{
          ...baseHandleStyle,
          right: "-15px", // push slightly outside border so edge is visible
          top: "50%",
          transform: "translateY(-50%)",
        }}
      />
    </div>
  );
}
