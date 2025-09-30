import { InputLabel, Button } from "@mui/material";
import { useState } from "react";
import * as sf from "../models/sensorsFailsMap";

export default function TransporterForm({model, setModels, setNodes }){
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
            mode: updatedModel.mode,
            travel_time_distribution: updatedModel.travel_time_distribution,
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

    return(
        <div style={{ padding: 8, border: "1px solid #ddd" }}>
        <h3>Transporter Settings</h3>
        <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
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

        {model.distribution == "Uniform" && (
            <>
  <InputLabel>Parameter a</InputLabel>
  <input
    type="text" 
    value={model.a ?? ""}
    onChange={(e) => handleChange("a", e.target.value)}
    onBlur={() => {
      const floatVal = parseFloat(model.a);
      if (isNaN(floatVal) || (floatVal===model.b && floatVal==0)) {
        handleChange("a", 1); 
      } else {
        handleChange("a", floatVal); 
      }
    }}
  />

  <InputLabel>Parameter b</InputLabel>
  <input
    type="text"
    value={model.b ?? ""}
    onChange={(e) => handleChange("b", e.target.value)}
    onBlur={() => {
      const floatVal = parseFloat(model.b);
      if (isNaN(floatVal) || (floatVal===model.a && floatVal==0)) {
        handleChange("b", 1);
      } else {
        handleChange("b", floatVal);
      }
    }}
  />
</>
        )}

        {model.distribution == "Exponential" && (
<>
  <InputLabel>Parameter λ</InputLabel>
  <input
    type="text"
    value={model.lambda ?? 1}
    onChange={(e) => handleChange("lambda", e.target.value)}
    onBlur={() => {
      const rawVal = model.lambda;
      const floatVal = parseFloat(rawVal);

      if (isNaN(floatVal) || floatVal <= 0) {
        handleChange("lambda", 1); 
      } else {
        handleChange("lambda", floatVal);
      }
    }}
  />
</>
        )}

        {model.distribution == "Normal" && (
<>
  <InputLabel>Parameter μ</InputLabel>
  <input
    type="text"
    value={model.mu ?? 1}
    onChange={(e) => handleChange("mu", e.target.value)} 
    onBlur={() => {
      const rawVal = model.mu;
      const floatVal = parseFloat(rawVal);

      if (isNaN(floatVal) || floatVal <= 0) {
        handleChange("mu", 1);
      } else {
        handleChange("mu", floatVal);
      }
    }}
  />

  <InputLabel>Parameter σ</InputLabel>
  <input
    type="text"
    value={model.sigma ?? 1}
    onChange={(e) => handleChange("sigma", e.target.value)} 
    onBlur={() => {
      const rawVal = model.sigma;
      const floatVal = parseFloat(rawVal);

      if (isNaN(floatVal) || floatVal <= 0) {
        handleChange("sigma", 1); 
      } else {
        handleChange("sigma", floatVal);
      }
    }}
  />
</>
        )}

        {model.distribution == "Fixed" && (
<>
  <InputLabel>Time</InputLabel>
  <input
    type="text"
    value={model.fixed_time ?? 1}
    onChange={(e) => handleChange("fixed_time", e.target.value)}
    onBlur={() => {
      const rawVal = model.fixed_time;
      const floatVal = parseFloat(rawVal);

      if (isNaN(floatVal) || floatVal <= 0 ) {
        handleChange("fixed_time", 1);
      } else {
        handleChange("fixed_time", floatVal);
      }
    }}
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
        
        {model.mode == "Continuous" && (
            <>
                <InputLabel>Min time between elements</InputLabel>
                <input
                    type="number"
                    min="0"
                    value={model.continuous_max_time}
                    onChange={(e) => handleChange("continuous_max_time", e.target.value === "" ? 0 : parseInt(e.target.value))}
                />
            </>
        )}

        {model.mode == "Mobile" && (
            <>
                <InputLabel>Max capacity</InputLabel>
                <input
                    type="number"
                    min="0"
                    value={model.mobile_max_capacity}
                    onChange={(e) => handleChange("mobile_max_capacity", e.target.value === "" ? 0 : parseInt(e.target.value))}
                />
                <InputLabel>Time before transport</InputLabel>
                <input
                    type="number"
                    min="0"
                    value={model.mobile_max_time}
                    onChange={(e) => handleChange("mobile_max_time", e.target.value === "" ? 0 : parseInt(e.target.value))}
                />
            </>
        )}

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