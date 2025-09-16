import { InputLabel, Button } from "@mui/material";
import { useState, useEffect } from "react";
import * as sf from "../models/sensorsFailsMap";

export default function ConsumerTransformerForm({ model, setModels, setNodes }) {
  const currentSensors = model.sensors.map((sensor) => sensor.type);

  const [sensorSelection, setSensorSelection] = useState("Counter");

  // Local editable copy of input_elements (kept in sync with model.input_elements)
  const defaultFirstInput = { element: "", attribute: "", variants: [["", "Uniform", null]] };
  const [editingInputs, setEditingInputs] = useState(
    (model.input_elements && model.input_elements.length > 0) ? model.input_elements : [defaultFirstInput]
  );

  // Keep editingInputs synced if model.input_elements changes externally
  useEffect(() => {
    if (Array.isArray(model.input_elements) && model.input_elements.length > 0) {
      setEditingInputs(model.input_elements);
    } else {
      // if model has no input_elements, ensure there's at least one
      setEditingInputs([defaultFirstInput]);
    }
  }, [model.input_elements]);

  // Helper to update model + React Flow node in one place
  const updateModel = (updates) => {

    const updatedModel = { ...model, ...updates };

    // ensure inputs >= 1
    if (typeof updatedModel.inputs !== "number" || updatedModel.inputs < 1) {
      updatedModel.inputs = Math.max(1, (updatedModel.input_elements?.length ?? 1));
    }

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));

    setNodes((nds) =>
      nds.map((n) =>
        n.id === model.id
          ? {
              ...n,
              data: {
                ...n.data,
                inputs: updatedModel.inputs,
                outputs: updatedModel.outputs,
                output_element: updatedModel.output_element,
                element_output_type: updatedModel.output_element,
                time_distribution: updatedModel.time_distribution,
                name: updatedModel.name,
                variant: updatedModel.variant,
                sensors: updatedModel.sensors,
                fails: updatedModel.fails,
                input_elements: updatedModel.input_elements,
                output_elements: updatedModel.output_elements,
              },
            }
          : n
      )
    );
  };


  const handleChange = (field, value) => updateModel({ [field]: value });

  // Ensure model has at least 1 input element on mount (if missing)
  useEffect(() => {
    if (!Array.isArray(model.input_elements) || model.input_elements.length === 0) {
      updateModel({ input_elements: editingInputs, inputs: Math.max(1, editingInputs.length) });
    }
  }, []);

  // === Input elements handlers ===
  const handleAddInput = () => {
    const newInput = { element: "", attribute: "", variants: [["", "Uniform", null]] };
    const updated = [...editingInputs, newInput];
    setEditingInputs(updated);
    updateModel({ input_elements: updated, inputs: (model.inputs ?? 1) + 1 });
  };

  const handleRemoveInput = (index) => {
    // Protect the case where there's only one input left — never remove below 1
    if (editingInputs.length <= 1) return;

    const updated = editingInputs.filter((_, i) => i !== index);
    setEditingInputs(updated);
    updateModel({ input_elements: updated, inputs: Math.max(1, (model.inputs ?? 1) - 1) });
  };

  const handleInputChange = (index, field, value) => {
    const updated = editingInputs.map((it, i) => (i === index ? { ...it, [field]: value } : it));
    setEditingInputs(updated);
    updateModel({ input_elements: updated });
  };

  const handleAddVariant = (index) => {
    const updated = [...editingInputs];
    updated[index] = {
      ...updated[index],
      variants: [...(updated[index].variants || []), ["", "Uniform", null]],
    };
    setEditingInputs(updated);
    updateModel({ input_elements: updated });
  };

  const handleVariantChange = (inputIndex, variantIndex, field, value) => {
    const updated = [...editingInputs];
    const v = [...(updated[inputIndex].variants || [])];
    let [val, dist, fixed] = v[variantIndex] ?? ["", "Uniform", null];

    if (field === "value") val = value;
    if (field === "distribution") {
      dist = value;
      if (value !== "Fixed") fixed = null;
    }
    if (field === "fixed") {
      fixed = value === "" ? null : parseInt(value) || 0;
    }

    v[variantIndex] = [val, dist, fixed];
    updated[inputIndex] = { ...updated[inputIndex], variants: v };

    setEditingInputs(updated);
    updateModel({ input_elements: updated });
  };


  const defaultFirstOutput = {
    element: "",
    attribute: "",
    requirements: editingInputs.map(() => 0),
    variants: [["", "Uniform", null]],
  };
  const [editingOutputs, setEditingOutputs] = useState(
    (model.output_elements && model.output_elements.length > 0)
      ? model.output_elements
      : [defaultFirstOutput]
  );



  const handleAddOutput = () => {
    const newOutput = {
      element: "",
      attribute: "",
      requirements: editingInputs.map(() => 0),
      variants: [["", "Uniform", null]],
    };
    const updated = [...editingOutputs, newOutput];
    setEditingOutputs(updated);
    updateModel({ output_elements: updated, outputs: (model.outputs ?? 0) + 1 });
  };

  const handleRemoveOutput = (index) => {
    if (editingOutputs.length <= 1) return; 
    const updated = editingOutputs.filter((_, i) => i !== index);
    setEditingOutputs(updated);
    updateModel({ 
      output_elements: updated, 
      outputs: Math.max(1, (model.outputs ?? 1) - 1) 
    });
  };

  const handleOutputChange = (index, field, value) => {
    const updated = editingOutputs.map((it, i) =>
      i === index ? { ...it, [field]: value } : it
    );
    setEditingOutputs(updated);
    updateModel({ output_elements: updated });
  };

  const handleRequirementChange = (outputIndex, inputIndex, value) => {
    const updated = [...editingOutputs];
    const reqs = [...updated[outputIndex].requirements];
    reqs[inputIndex] = value;
    updated[outputIndex] = { ...updated[outputIndex], requirements: reqs };
    setEditingOutputs(updated);
    updateModel({ output_elements: updated });
  };




  

  useEffect(() => {
    if (Array.isArray(model.output_elements) && model.output_elements.length > 0) {
      setEditingOutputs(model.output_elements);
    } else {
      setEditingOutputs([defaultFirstOutput]);
    }
  }, [model.output_elements]);

  useEffect(() => {
    setEditingOutputs((prev) =>
      prev.map((out) => {
        let reqs = [...out.requirements];

        // If inputs were added, extend requirements with zeros
        if (editingInputs.length > reqs.length) {
          reqs = [...reqs, ...Array(editingInputs.length - reqs.length).fill(0)];
        }

        // If inputs were removed, trim requirements
        if (editingInputs.length < reqs.length) {
          reqs = reqs.slice(0, editingInputs.length);
        }

        return { ...out, requirements: reqs };
      })
    );
  }, [editingInputs]);

  useEffect(() => {  //Verify if there is at least one output
    if (Array.isArray(model.output_elements) && model.output_elements.length > 0) {
      setEditingOutputs(model.output_elements);
    } else {
      setEditingOutputs([defaultFirstOutput]);
      updateModel({ output_elements: [defaultFirstOutput], outputs: 1 });
    }
  }, [model.output_elements]);

  // === Sensors & Fails add/remove use existing pattern ===
  const addSensor = () => {
    if (!sensorSelection) return;
    const newSensor = new sf[sensorSelection](model.id, model);
    const newSensorsArray = [...(model.sensors || []), newSensor];
    updateModel({ sensors: newSensorsArray });
    const remainingSensors = ["Counter", "Flow", "OnPercentage", "FunctioningPercentage"].filter(
      (s) => !newSensorsArray.map((s) => s.type).includes(s)
    );
    setSensorSelection(remainingSensors[0] || "");
  };

  const addFail = () => {
    const newFail = new sf["Fail"](model.id, model);
    const newFailsArray = [...(model.fails || []), newFail];
    updateModel({ fails: newFailsArray });
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Consumer/Transformer Settings</h3>

      <InputLabel>Name</InputLabel>
      <input type="text" value={model.name} onChange={(e) => handleChange("name", e.target.value)} />

      <InputLabel>Variant</InputLabel>
      <select value={model.variant} onChange={(e) => handleChange("variant", e.target.value)}>
        <option value="Consumer">Consumer</option>
        <option value="Transformer">Transformer</option>
      </select>


      <InputLabel>Distribution</InputLabel>
      <select value={model.distribution} onChange={(e) => handleChange("distribution", e.target.value)}>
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

      {/* === Dynamic Inputs Section === */}
      <h4>Input Elements</h4>
      <div style={{ marginBottom: 8 }}>
        <Button onClick={handleAddInput}>+ Add Input Element</Button>
      </div>

      {editingInputs.map((input, i) => (
        <div key={i} style={{ margin: "1rem 0", padding: "0.5rem", border: "1px solid #ccc" }}>
          <InputLabel>Element</InputLabel>
          <input
            type="text"
            value={input.element}
            onChange={(e) => handleInputChange(i, "element", e.target.value)}
          />

          <InputLabel>Attribute</InputLabel>
          <input
            type="text"
            value={input.attribute}
            onChange={(e) => handleInputChange(i, "attribute", e.target.value)}
          />

          <InputLabel>Variants</InputLabel>
          {input.variants?.map((variant, j) => (
            <div key={j} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", alignItems: "center" }}>
              <input
                type="text"
                placeholder="Value"
                value={variant[0]}
                onChange={(e) => handleVariantChange(i, j, "value", e.target.value)}
              />
              <select
                value={variant[1]}
                onChange={(e) => handleVariantChange(i, j, "distribution", e.target.value)}
              >
                <option value="Uniform">Uniform</option>
                <option value="Normal">Normal</option>
                <option value="Exponential">Exponential</option>
                <option value="Fixed">Fixed</option>
              </select>

              {variant[1] === "Fixed" && (
                <input
                  type="number"
                  min="0"
                  placeholder="Fixed time"
                  value={variant[2] ?? ""}
                  onChange={(e) => handleVariantChange(i, j, "fixed", e.target.value)}
                />
              )}
            </div>
          ))}

          <div style={{ marginTop: 6 }}>
            <Button onClick={() => handleAddVariant(i)}>+ Add Variant</Button>

            {/* Show Remove button only when there's more than one element */}
            {editingInputs.length > 1 && (
              <Button style={{ marginLeft: 12, color: "red" }} onClick={() => handleRemoveInput(i)}>
                Remove Input
              </Button>
            )}
          </div>
        </div>
      ))}

      {/* Output section */}

      <h4>Output Elements</h4>
      <div style={{ marginBottom: 8 }}>
        <Button onClick={handleAddOutput}>+ Add Output Element</Button>
      </div>

      {editingOutputs.map((output, i) => (
        <div
          key={i}
          style={{ margin: "1rem 0", padding: "0.5rem", border: "1px solid #ccc" }}
        >
          <InputLabel>Output Element</InputLabel>
          <input
            type="text"
            value={output.element}
            onChange={(e) => handleOutputChange(i, "element", e.target.value)}
          />

          <InputLabel>Attribute</InputLabel>
          <input
            type="text"
            value={output.attribute}
            onChange={(e) => handleOutputChange(i, "attribute", e.target.value)}
          />

          <InputLabel>Variant</InputLabel>
          {/* Always one single variant */}
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Value"
              value={output.variants?.[0]?.[0] ?? ""}
              onChange={(e) =>
                handleOutputChange(i, "variants", [[e.target.value, output.variants?.[0]?.[1] || "Uniform", output.variants?.[0]?.[2] || null]])
              }
            />
          </div>

          {editingOutputs.length > 1 && (
            <Button
              style={{ marginTop: 6, color: "red" }}
              onClick={() => handleRemoveOutput(i)}
            >
              Remove Output
            </Button>
          )}

          <InputLabel>Requirements</InputLabel>
          {editingInputs.map((inp, j) => (
            <div key={j} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <span>{inp.element || `Input ${j + 1}`}</span>
              <input
                type="number"
                min="0"
                value={output.requirements[j] ?? 0}
                onChange={(e) =>
                  handleRequirementChange(i, j, parseInt(e.target.value) || 0)
                }
              />
            </div>
          ))}
        </div>
      ))}

      {/* === Sensors === */}
      <InputLabel>Sensors</InputLabel>
      <select value={sensorSelection} onChange={(e) => setSensorSelection(e.target.value)}>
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
      <Button onClick={addSensor}>Add</Button>

      {/* === Fails === */}
      <InputLabel>Fails</InputLabel>
      <Button onClick={addFail}>Add</Button>
    </div>
  );
}
