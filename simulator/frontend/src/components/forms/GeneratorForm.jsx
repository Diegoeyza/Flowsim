import { InputLabel, Button } from "@mui/material";
import * as sf from "../models/sensorsFailsMap";
import { useState } from "react";


export default function GeneratorForm({ model, setModels, setNodes }) {
  const currentSensors = model.sensors.map((sensor) => sensor.type);
  const [sensorSelection, setSensorSelection] = useState("Counter");

  const handleChange = (field, value) => {
    // Create updated model
    const updatedModel = { ...model, [field]: value };

    // Update internal model
    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));

    // Update node data for React Flow
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id !== model.id) return n;
        return {
          ...n,
          data: {
            ...n.data,
            element: updatedModel.element,
            ammountDisplay:
              updatedModel.limited === false ? "∞" : updatedModel.ammount ?? 0,
          },
          // force React Flow to detect a change
          // by providing a new object reference
        };
      })
    );
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Generator Settings</h3>

      <InputLabel>Element</InputLabel>
      <input
        type="text"
        value={model.element}
        onChange={(e) => handleChange("element", e.target.value)}
      />

      <InputLabel>Limited</InputLabel>
      <select
        value={model.limited ? "true" : "false"}
        onChange={(e) => handleChange("limited", e.target.value === "true")}
      >
        <option value="true">True</option>
        <option value="false">False</option>
      </select>

      {model.limited && (
        <>
          <InputLabel>Amount</InputLabel>
          <input
            type="number"
            value={model.ammount ?? ""}
            onChange={(e) =>
              handleChange("ammount", parseInt(e.target.value) || 0)
            }
          />
        </>
      )}

      <InputLabel>Distribution</InputLabel>
      <select
        value={model.distribution}
        onChange={(e) => handleChange("distribution", e.target.value)}
      >
        <option value="uniform">Uniform</option>
        <option value="exponential">Exponential</option>
        <option value="normal">Normal</option>
        <option value="fixed">Fixed</option>
      </select>

      <InputLabel>Sensors</InputLabel>
      <select
        value={sensorSelection}
        onChange={(e) => setSensorSelection(e.target.value)}
      >
        {[
          { value: "Counter", label: "Counter" },
          { value: "Flow", label: "Flow measure" },
          { value: "Min/max", label: "Min / max" },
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
          if (!sensorSelection) return; // safety check

          const newSensor = new sf[sensorSelection](model.id, model); 
          const newSensorsArray = [...model.sensors, newSensor]; 
          handleChange("sensors", newSensorsArray); 

          const remainingSensors = ["Counter", "Flow", "Min/max", "OnPercentage", "FunctioningPercentage"]
            .filter((s) => !newSensorsArray.map((s) => s.type).includes(s));
          setSensorSelection(remainingSensors[0] || "");
        }}
      >
        Add
      </Button>

      <InputLabel>Fails</InputLabel>
      <Button
        onClick={() => {
          const newFail = new sf["Fail"](model.id, model); 
          const newFailsArray = [...model.fails, newFail]; 
          handleChange("fails", newFailsArray); 
        }}
      >
        Add
      </Button>
    </div>
  );
}
