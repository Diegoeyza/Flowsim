import { InputLabel, Button } from "@mui/material";
import { useState } from "react";
import * as sf from "../models/sensorsFailsMap";

export default function OutputForm({ model, setModels, setNodes }) {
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
            inputs: updatedModel.inputs,
            name: updatedModel.name,
            sensors: updatedModel.sensors, 
            fails: updatedModel.fails,     
          },
          // force React Flow to detect a change
          // by providing a new object reference
        };
      })
    );

  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Output Settings</h3>
      <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
        />
        
      <InputLabel>Inputs</InputLabel>
      <input
        type="number"
        min="1"
        value={model.inputs}
        onChange={(e) => handleChange("inputs", e.target.value === "" ? 0 : parseInt(e.target.value))}
      />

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
          if (!sensorSelection) return; // safety check

          const newSensor = new sf[sensorSelection](model.id, model); 
          const newSensorsArray = [...model.sensors, newSensor]; 
          handleChange("sensors", newSensorsArray); 

          const remainingSensors = ["Counter", "Flow", "OnPercentage", "FunctioningPercentage"]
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
