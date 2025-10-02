import { InputLabel, Button } from "@mui/material";
import { useState } from "react";
import * as sf from "../models/sensorsFailsMap";

export default function TransporterForm({ model, setModels, setNodes }) {
  const currentSensors = model.sensors.map((sensor) => sensor.type);
  const [sensorSelection, setSensorSelection] = useState("Counter");

  const handleChange = (field, value) => {
    const updatedModel = { ...model, [field]: value };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));

    setNodes((nds) =>
      nds.map((n) =>
        n.id !== model.id
          ? n
          : {
              ...n,
              data: {
                ...n.data,
                mode: updatedModel.mode,
                travel_time_distribution: updatedModel.travel_time_distribution,
                name: updatedModel.name,
                sensors: updatedModel.sensors,
                fails: updatedModel.fails,
              },
            }
      )
    );
  };

  // ✅ Validation helpers
  const validatePositiveInt = (raw, fallback = 1) => {
    const val = parseInt(raw);
    if (isNaN(val) || val <= 0) return fallback;
    return val;
  };

  const validatePositiveFloat = (raw, fallback = 1, notEqual = null) => {
    const val = parseFloat(raw);
    if (isNaN(val) || val <= 0) return fallback;
    if (notEqual !== null && val === notEqual) return fallback;
    return val;
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Transporter Settings</h3>

      <InputLabel>Name</InputLabel>
      <input
        type="text"
        value={model.name}
        onChange={(e) => handleChange("name", e.target.value)}
      />

      <InputLabel>Distribution</InputLabel>
      <select
        value={model.distribution}
        onChange={(e) => handleChange("distribution", e.target.value)}
      >
        <option value="Uniform">Uniform</option>
        <option value="Exponential">Exponential</option>
        <option value="Normal">Normal</option>
        <option value="Fixed">Fixed</option>
      </select>

      {/* --- Uniform --- */}
      {model.distribution === "Uniform" && (
        <>
          <InputLabel>Parameter a</InputLabel>
          <input
            type="text"
            value={model.a ?? ""}
            onChange={(e) => handleChange("a", e.target.value)}
            onBlur={() =>
              handleChange("a", validatePositiveFloat(model.a, 1))
            }
          />

          <InputLabel>Parameter b</InputLabel>
          <input
            type="text"
            value={model.b ?? ""}
            onChange={(e) => handleChange("b", e.target.value)}
            onBlur={() =>
              handleChange(
                "b",
                validatePositiveFloat(model.b, 1, model.a)
              )
            }
          />
        </>
      )}

      {/* --- Exponential --- */}
      {model.distribution === "Exponential" && (
        <>
          <InputLabel>Parameter λ</InputLabel>
          <input
            type="text"
            value={model.lambda ?? ""}
            onChange={(e) => handleChange("lambda", e.target.value)}
            onBlur={() =>
              handleChange("lambda", validatePositiveFloat(model.lambda, 1))
            }
          />
        </>
      )}

      {/* --- Normal --- */}
      {model.distribution === "Normal" && (
        <>
          <InputLabel>Parameter μ</InputLabel>
          <input
            type="text"
            value={model.mu ?? ""}
            onChange={(e) => handleChange("mu", e.target.value)}
            onBlur={() => handleChange("mu", parseFloat(model.mu) || 0)}
          />

          <InputLabel>Parameter σ</InputLabel>
          <input
            type="text"
            value={model.sigma ?? ""}
            onChange={(e) => handleChange("sigma", e.target.value)}
            onBlur={() =>
              handleChange("sigma", validatePositiveFloat(model.sigma, 1))
            }
          />
        </>
      )}

      {/* --- Fixed --- */}
      {model.distribution === "Fixed" && (
        <>
          <InputLabel>Time</InputLabel>
          <input
            type="text"
            value={model.fixed_time ?? ""}
            onChange={(e) => handleChange("fixed_time", e.target.value)}
            onBlur={() =>
              handleChange("fixed_time", validatePositiveFloat(model.fixed_time, 1))
            }
          />
        </>
      )}

      <InputLabel>Mode</InputLabel>
      <select
        value={model.mode}
        onChange={(e) => handleChange("mode", e.target.value)}
      >
        <option value="Continuous">Continuous</option>
        <option value="Mobile">Mobile</option>
      </select>

      {model.mode === "Continuous" && (
        <>
          <InputLabel>Min time between elements</InputLabel>
          <input
            type="number"
            value={model.continuous_max_time ?? ""}
            onChange={(e) => handleChange("continuous_max_time", e.target.value)}
            onBlur={() =>
              handleChange(
                "continuous_max_time",
                validatePositiveFloat(model.continuous_max_time, 1)
              )
            }
          />
        </>
      )}

      {model.mode === "Mobile" && (
        <>
          <InputLabel>Max capacity</InputLabel>
          <input
            type="number"
            value={model.mobile_max_capacity ?? ""}
            onChange={(e) => handleChange("mobile_max_capacity", e.target.value)}
            onBlur={() =>
              handleChange(
                "mobile_max_capacity",
                validatePositiveFloat(model.mobile_max_capacity, 1)
              )
            }
          />

          <InputLabel>Time before transport</InputLabel>
          <input
            type="number"
            value={model.mobile_max_time ?? ""}
            onChange={(e) => handleChange("mobile_max_time", e.target.value)}
            onBlur={() =>
              handleChange(
                "mobile_max_time",
                validatePositiveFloat(model.mobile_max_time, 1)
              )
            }
          />
        </>
      )}

      {/* --- Sensors --- */}
      <InputLabel>Sensors</InputLabel>
      <select
        value={sensorSelection}
        onChange={(e) => setSensorSelection(e.target.value)}
      >
        {[
          { value: "Counter", label: "Counter" },
          { value: "Flow", label: "Flow measure" },
          { value: "OnPercentage", label: "On percentage" },
          { value: "FunctioningPercentage", label: "Functioning percentage" },
        ]
          .filter((opt) => !currentSensors.includes(opt.value))
          .map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
      </select>
      <Button
        onClick={() => {
          if (!sensorSelection) return;
          const newSensor = new sf[sensorSelection](model.id, model);
          const newSensorsArray = [...model.sensors, newSensor];
          handleChange("sensors", newSensorsArray);

          const remaining = [
            "Counter",
            "Flow",
            "OnPercentage",
            "FunctioningPercentage",
          ].filter((s) => !newSensorsArray.map((s) => s.type).includes(s));
          setSensorSelection(remaining[0] || "");
        }}
      >
        Add
      </Button>

      <InputLabel>Fails</InputLabel>
      <Button
        onClick={() => {
          const newFail = new sf["Fail"](model.id, model);
          handleChange("fails", [...model.fails, newFail]);
        }}
      >
        Add
      </Button>
    </div>
  );
}
