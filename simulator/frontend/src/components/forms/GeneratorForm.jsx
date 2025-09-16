import { InputLabel, Button } from "@mui/material";
import * as sf from "../models/sensorsFailsMap";
import { useState } from "react";


export default function GeneratorForm({ model, setModels, setNodes }) {
  const currentSensors = model.sensors.map((sensor) => sensor.type);
  const [editingAttrs, setEditingAttrs] = useState({});
  // console.log(model)
  const [sensorSelection, setSensorSelection] = useState("Counter");
  const [attrValue, setAttrValue] = useState("")

  const handleAttrChange = (name) => {
    const updatedAttrs = {
      ...(model.attrs ?? {}),
      [name]: { values: [] },
    };
    const updatedModel = { ...model, attrs: updatedAttrs };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  const handleAddAttrValue = (attrName, value, prob) => {
    const currentAttr = model.attrs[attrName] ?? { values: [] };
    const newValues = [...currentAttr.values, { value, prob }];

    const updatedAttrs = {
      ...model.attrs,
      [attrName]: { values: newValues },
    };

    const updatedModel = { ...model, attrs: updatedAttrs };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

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
            element_type: updatedModel.element,
            ammountDisplay:
              updatedModel.limited === false ? "∞" : updatedModel.ammount ?? 0,
            sensors: updatedModel.sensors, 
            fails: updatedModel.fails,     
            distribution: updatedModel.distribution,
          },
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

      <InputLabel>Attributes</InputLabel>
      <div>
        <input
          type="text"
          value={attrValue}
          onChange={(e) => {setAttrValue(e.target.value)}}
        />
        <Button
          onClick={() => {handleAttrChange(attrValue)}}
        >
          Add
        </Button>
      </div>

      <hr />

      {Object.entries(model.attrs).map(([key, attr]) => {
        const editing = editingAttrs[key] ?? attr; // either temporary edits or current data
        const totalProb = editing.values.reduce((sum, v) => sum + v.prob, 0);

        return (
          <div key={key} style={{ marginBottom: "1rem", padding: "0.5rem", border: "1px solid #ccc" }}>
            <strong>{key}</strong>

            {editing.values.map((v, i) => (
              <div key={i} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                <input
                  type="text"
                  value={v.value}
                  onChange={(e) => {
                    const newValues = editing.values.map((x, idx) =>
                      idx === i ? { ...x, value: e.target.value } : x
                    );
                    setEditingAttrs({
                      ...editingAttrs,
                      [key]: { ...editing, values: newValues },
                    });
                  }}
                />
                <input
                  type="number"
                  value={v.prob}
                  onChange={(e) => {
                    const prob = parseInt(e.target.value) || 0;
                    const newValues = editing.values.map((x, idx) =>
                      idx === i ? { ...x, prob } : x
                    );
                    setEditingAttrs({
                      ...editingAttrs,
                      [key]: { ...editing, values: newValues },
                    });
                  }}
                />
                %
              </div>
            ))}

            {/* Add new value row */}
            <Button
              onClick={() => {
                const newValues = [...editing.values, { value: "", prob: 0 }];
                setEditingAttrs({
                  ...editingAttrs,
                  [key]: { ...editing, values: newValues },
                });
              }}
            >
              + Add Value
            </Button>

            {/* Prob sum check */}
            <p style={{ color: totalProb === 100 ? "green" : "red" }}>
              Total probability: {totalProb}%
            </p>

            {/* Apply changes */}
            <Button
              disabled={totalProb !== 100}
              onClick={() => {
                const updatedAttrs = {
                  ...model.attrs,
                  [key]: editing,
                };
                const updatedModel = { ...model, attrs: updatedAttrs };
                setModels((m) => ({
                  ...m,
                  [model.id]: updatedModel,
                }));
                // clear temp edits after applying
                setEditingAttrs((prev) => {
                  const copy = { ...prev };
                  delete copy[key];
                  return copy;
                });
              }}
            >
              Apply
            </Button>

            <Button
              disabled={editing.values.length === 0}
              onClick={() => {
                const newValues = editing.values.slice(0, -1); // drop the last one
                setEditingAttrs({
                  ...editingAttrs,
                  [key]: { ...editing, values: newValues },
                });
              }}
            >
              - Remove Last
            </Button>
          </div>
        );
      })}

      <hr />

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
