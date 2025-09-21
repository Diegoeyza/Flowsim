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
        value={model.travel_time_distribution}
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
                type="number"
                value={model.a ?? ""}
                onChange={(e) =>
                    handleChange("a", e.target.value === "" ? 0 : parseInt(e.target.value))
                }
                />

                <InputLabel>Parameter b</InputLabel>
                <input
                type="number"
                value={model.b ?? ""}
                onChange={(e) =>
                    handleChange("b", e.target.value === "" ? 0 : parseInt(e.target.value))
                }
                />
            </>
        )}

        {model.distribution == "Exponential" && (
            <>
                <InputLabel>Parameter λ</InputLabel>
                <input
                type="number"
                value={model.lambda ?? ""}
                onChange={(e) =>
                    handleChange("lambda", e.target.value === "" ? 0 : parseInt(e.target.value))
                }
                />
            </>
        )}

        {model.distribution == "Normal" && (
            <>
                <InputLabel>Parameter μ</InputLabel>
                <input
                type="number"
                value={model.mu ?? ""}
                onChange={(e) =>
                    handleChange("mu", e.target.value === "" ? 0 : parseInt(e.target.value))
                }
                />

                <InputLabel>Parameter σ</InputLabel>
                <input
                type="number"
                value={model.sigma ?? ""}
                onChange={(e) =>
                    handleChange("sigma", e.target.value === "" ? 0 : parseInt(e.target.value))
                }
                />
            </>
        )}

        {model.distribution == "Fixed" && (
            <>
                <InputLabel>Travel Time</InputLabel>
                <input
                type="number"
                min="0"
                value={model.fixed_time ?? ""}
                onChange={(e) =>
                    handleChange("fixed_time", e.target.value === "" ? 0 : parseInt(e.target.value))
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