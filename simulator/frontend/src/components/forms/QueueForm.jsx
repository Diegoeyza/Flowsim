import { InputLabel, Button } from "@mui/material";
import { useState } from "react";
import * as sf from "../models/sensorsFailsMap";

export default function QueueForm({ model, setModels, setNodes }) {

  const priority = model.priority || [];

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
            outputs: updatedModel.outputs,
            capacity: updatedModel.limited === false ? "∞" : updatedModel.capacity ?? 0,
            strategy: updatedModel.strategy,
            limited: updatedModel.limited,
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

  const handlePriorityChange = (idx, value) => {
    const newPriority = [...priority];
    newPriority[idx] = value;
    handleChange("priority", newPriority);
  };

  const addPriorityField = () => {
    handleChange("priority", [...priority, ""]);
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Queue Settings</h3>
      <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
        />
        
      <InputLabel>Strategy</InputLabel>
      <select
        value={model.strategy}
        onChange={(e) => handleChange("strategy", e.target.value)}
      >
        <option value="FIFO">FIFO</option>
        <option value="LIFO">LIFO</option>
        <option value="Random">Random</option>
        <option value="Priority">Priority</option>
      </select>

      {model.strategy === "Priority" && (
        <>
          <InputLabel>Priority for</InputLabel>
          <input
           type="text"
           value={model.priority_field} 
           onChange={(e) => handleChange("priority_field", e.target.value)}
           placeholder={"Attribute"}
          />
          {priority.map((p, idx) => (
            <div key={idx} style={{ marginBottom: 4 }}>
              <input
                type="text"
                value={p}
                onChange={(e) => handlePriorityChange(idx, e.target.value)}
                placeholder={`Priority ${idx + 1}`}
              />
            </div>
          ))}
          <Button onClick={addPriorityField} variant="outlined" size="small">
            Add field
          </Button>
          
          <InputLabel>Ordered by</InputLabel>
          <select
            value={model.order}
            onChange={(e) => handleChange("order", e.target.value)}
          >
            <option value="Ascending">Ascending</option>
            <option value="Descending">Descending</option>
          </select>
        </>
      )}
      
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
          <InputLabel>Capacity</InputLabel>
          <input
            type="number"
            min="0"
            value={model.capacity === Infinity ? "" : model.capacity}
            onChange={(e) => handleChange("capacity", e.target.value === "" ? 0 : parseInt(e.target.value))}
          />
        </>
      )}

      <InputLabel>Inputs</InputLabel>
      <input
        type="number"
        min="1"
        value={model.inputs}
        onChange={(e) => handleChange("inputs", e.target.value === "" ? 0 : parseInt(e.target.value))}
      />

      <InputLabel>Outputs</InputLabel>
      <input
        type="number"
        min="1"
        value={model.outputs}
        onChange={(e) => handleChange("outputs", e.target.value === "" ? 0 : parseInt(e.target.value))}
      />

      <InputLabel>Sensors</InputLabel>
      <select
        value={sensorSelection}
        onChange={(e) => setSensorSelection(e.target.value)}
      >
        {[
          { value: "Counter", label: "Counter" },
          { value: "Flow", label: "Flow measure" },
          { value: "MinMax", label: "Min/max" },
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

          const remainingSensors = ["Counter", "Flow", "MinMax", "OnPercentage", "FunctioningPercentage"]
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
