import { InputLabel, Button } from "@mui/material";
import { useState } from "react";
import * as sf from "../models/sensorsFailsMap";

export default function ConsumerTransformerForm({model, setModels, setNodes }){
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
                    output_element: updatedModel.output_element,
                    element_output_type: updatedModel.output_element,
                    time_distribution: updatedModel.time_distribution,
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
        <h3>Consumer/Transformer Settings</h3>
        <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
        />

        <InputLabel>Output element</InputLabel>
        <input
            type="text"
            value={model.output_element}
            onChange={(e) => handleChange("output_element", e.target.value)
            }
        />

        <InputLabel>Distribution</InputLabel>
        <select
            value={model.time_distribution}
            onChange={(e) => handleChange("time_distribution", e.target.value)}
        >
            <option value="Uniform">Uniform</option>
            <option value="Exponential">Exponential</option>
            <option value="Normal">Normal</option>
            <option value="Fixed">Fixed</option>
        </select>

        {model.time_distribution == "Fixed" && (
            <>
                <InputLabel>Time</InputLabel>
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