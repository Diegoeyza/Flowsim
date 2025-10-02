import { InputLabel, Button } from "@mui/material";
import { useState, useEffect } from "react";
import * as sf from "../models/sensorsFailsMap";

export default function ConsumerTransformerForm({
  model,
  setModels,
  setNodes,
  elements,
}) {
  const currentSensors = model.sensors.map((sensor) => sensor.type);
  //console.log(model)
  const [sensorSelection, setSensorSelection] = useState("Counter");

  // Local editable copy of input_elements (kept in sync with model.input_elements)
  const defaultFirstInput = {
    element: "",
    attribute: "",
    variants: [["", "Uniform", null]],
  };
  const [editingInputs, setEditingInputs] = useState(
    model.input_elements && model.input_elements.length > 0
      ? model.input_elements
      : [defaultFirstInput]
  );

  // Keep editingInputs synced if model.input_elements changes externally
  useEffect(() => {
    if (
      Array.isArray(model.input_elements) &&
      model.input_elements.length > 0
    ) {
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
      updatedModel.inputs = Math.max(
        1,
        updatedModel.input_elements?.length ?? 1
      );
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
    if (
      !Array.isArray(model.input_elements) ||
      model.input_elements.length === 0
    ) {
      updateModel({
        input_elements: editingInputs,
        inputs: Math.max(1, editingInputs.length),
      });
    }
  }, []);

  // === Input elements handlers ===
  const handleAddInput = () => {
    //Aqui aniadir el que se ponga, sacando de elements su valor que va en updated
    const newInput = {
      element: "",
      attribute: "",
      variants: [["", "Uniform", null]],
    };
    const updated = [...editingInputs, newInput];
    setEditingInputs(updated);
    updateModel({ input_elements: updated, inputs: (model.inputs ?? 1) + 1 });
  };

  const handleRemoveInput = (index) => {
    // Protect the case where there's only one input left — never remove below 1
    if (editingInputs.length <= 1) return;

    const updated = editingInputs.filter((_, i) => i !== index);
    setEditingInputs(updated);
    updateModel({
      input_elements: updated,
      inputs: Math.max(1, (model.inputs ?? 1) - 1),
    });
  };

  const handleAddVariant = (output_index, attr_index) => {
    const updated = editingOutputs.map((output) => ({ ...output }));
    const updatedAttrs = updated[output_index].attrs.map((attr) => ({
      ...attr,
    }));
    let updatedVariations = updatedAttrs[attr_index].values.map(
      (variation) => ({ ...variation })
    );
    updatedVariations = [...updatedVariations, { opt: "", prob: 0 }];

    setEditingOutputs(updated);
    updateModel({ output_elements: updated });
  };

  const defaultFirstOutput = {
    element: "",
    attrs: [],
    requirements: editingInputs.map(() => 0),
  };
  const [editingOutputs, setEditingOutputs] = useState(
    model.output_elements && model.output_elements.length > 0
      ? model.output_elements
      : [defaultFirstOutput]
  );

  const handleAddOutput = () => {
    const newOutput = {
      element: "",
      attrs: [],
      requirements: editingInputs.map(() => 0),
    };
    const updated = [...editingOutputs, newOutput];
    setEditingOutputs(updated);
    updateModel({
      output_elements: updated,
      outputs: (model.outputs ?? 0) + 1,
    });
  };

  const safeNumber = (val, fallback = 1, opts = {}) => {
    let n = parseFloat(val);
    if (isNaN(n)) return fallback;
    if (opts.min !== undefined && n < opts.min) return opts.min;
    if (opts.max !== undefined && n > opts.max) return opts.max;
    return n;
  };

  const handleRemoveOutput = (index) => {
    if (editingOutputs.length <= 1) return;
    const updated = editingOutputs.filter((_, i) => i !== index);
    setEditingOutputs(updated);
    updateModel({
      output_elements: updated,
      outputs: Math.max(1, (model.outputs ?? 1) - 1),
    });
  };

  const handleOutputChange = (output_idx, attr_index, type, value) => {
    const updated = editingOutputs.map((editingOutput) => ({
      ...editingOutput,
    }));
    const updatedAttrs = updated[output_idx].attrs.map((attr) => ({ ...attr }));

    if (type === "bool" || type === "number") {
      updatedAttrs[attr_index].value = value;
    }
    if (type === "name") {
      updatedAttrs[attr_index].name = value;
    }
    updated[output_idx].attrs = updatedAttrs;

    setEditingOutputs(updated);
    updateModel({ output_elements: updated });
  };

  const handleVariationChange = (
    output_idx,
    attr_index,
    variation_index,
    value,
    type
  ) => {
    const updated = editingOutputs.map((editingOutput) => ({
      ...editingOutput,
    }));
    const updatedAttrs = updated[output_idx].attrs.map((attr) => ({ ...attr }));
    const updatedVariations = updatedAttrs[attr_index].value.map(
      (variation) => ({ ...variation })
    );

    if (type === "opt") {
      updatedVariations[variation_index].opt = value;
    }
    if (type === "prob") {
      updatedVariations[variation_index].prob = value;
    }

    updatedAttrs[attr_index].value = updatedVariations;
    updated[output_idx].attrs = updatedAttrs;

    setEditingOutputs(updated);
    updateModel({ output_elements: updated });
  };

  const handleRequirementChange = (outputIndex, inputIndex, value) => {
    const updated = [...editingOutputs];
    const reqs = [...(updated[outputIndex]?.requirements || [])];

    reqs[inputIndex] = value;
    updated[outputIndex] = { ...updated[outputIndex], requirements: reqs };

    setEditingOutputs(updated);
    updateModel({ output_elements: updated });
  };

  const handleTransformerChange = (outputIndex, value) => {
    const newElem = elements.find((obj) => obj.name === value);
    const updated = editingOutputs.map((output) => ({ ...output }));

    updated[outputIndex] = {
      ...updated[outputIndex],
      element: newElem.name,
      attrs: newElem.data.map((attr) => ({ ...attr })),
      requirements: editingInputs.map(() => 0),
    };
    setEditingOutputs(updated);
    updateModel({ output_elements: updated });
  };

  const handleDistributionChange = (distIndex, field, value) => {
    const updatedDistributions = [...model.alt_distributions];
    let updatedDist = {};

    if (field == "element" && value == "") {
      console.log("cambia mierda");
      updatedDist = {
        element: "",
        attr: "",
        type: "",
        value: "",
        distribution: "Uniform",
      };
    } else if (field == "attr") {
      const type = getAltDist(
        updatedDistributions[distIndex].element,
        value
      ).type;
      if (type == "bool") {
        updatedDist = {
          ...updatedDistributions[distIndex],
          [field]: value,
          type: type,
          value: true,
        };
      } else if (type == "number") {
        updatedDist = {
          ...updatedDistributions[distIndex],
          [field]: value,
          type: type,
          value: 0,
          condition: "=",
        };
      } else {
        updatedDist = {
          ...updatedDistributions[distIndex],
          [field]: value,
          type: type,
        };
      }
    } else {
      updatedDist = { ...updatedDistributions[distIndex], [field]: value };
    }

    updatedDistributions[distIndex] = updatedDist;

    updateModel({ alt_distributions: updatedDistributions });
  };

  const getAltDist = (elem, attr) => {
    const element = elements.find((e) => e.name === elem);
    const _attr = element.data.find((a) => a.name === attr);
    return _attr;
  };

  const getAltDistVariations = (elem, attr) => {
    const element = elements.find((e) => e.name === elem);
    const _attr = element.data.find((a) => a.name === attr);
    return _attr.values;
  };

  const handleAddDistribution = () => {
    const updatedDistributions = [
      ...model.alt_distributions,
      { element: "", attr: "", type: "", value: "", distribution: "Uniform" },
    ];
    updateModel({ alt_distributions: updatedDistributions });
  };

  useEffect(() => {
    if (
      Array.isArray(model.output_elements) &&
      model.output_elements.length > 0
    ) {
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
          reqs = [
            ...reqs,
            ...Array(editingInputs.length - reqs.length).fill(0),
          ];
        }

        // If inputs were removed, trim requirements
        if (editingInputs.length < reqs.length) {
          reqs = reqs.slice(0, editingInputs.length);
        }

        return { ...out, requirements: reqs };
      })
    );
  }, [editingInputs]);

  useEffect(() => {
    //Verify if there is at least one output
    if (
      Array.isArray(model.output_elements) &&
      model.output_elements.length > 0
    ) {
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
    const remainingSensors = [
      "Counter",
      "Flow",
      "OnPercentage",
      "FunctioningPercentage",
    ].filter((s) => !newSensorsArray.map((s) => s.type).includes(s));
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
      <input
        type="text"
        value={model.name}
        onChange={(e) => handleChange("name", e.target.value)}
      />

      <InputLabel>Variant</InputLabel>
      <select
        value={model.variant}
        onChange={(e) => handleChange("variant", e.target.value)}
      >
        <option value="Consumer">Consumer</option>
        <option value="Transformer">Transformer</option>
      </select>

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
              if (
                isNaN(floatVal) ||
                (floatVal === model.b && floatVal == 0) ||
                floatVal < 0
              ) {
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
              if (
                isNaN(floatVal) ||
                (floatVal === model.a && floatVal == 0) ||
                floatVal < 0
              ) {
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

              if (isNaN(floatVal) || floatVal <= 0) {
                handleChange("fixed_time", 1);
              } else {
                handleChange("fixed_time", floatVal);
              }
            }}
          />
        </>
      )}

      <button onClick={handleAddDistribution}> Add Alt </button>
      <hr />
      {model.alt_distributions.map((distribution, idx) => (
        <div key={idx}>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
          >
            <InputLabel> From </InputLabel>
            <select
              onChange={(e) =>
                handleDistributionChange(idx, "element", e.target.value)
              }
              value={distribution.element}
            >
              <option value=""> - Element - </option>
              {model.input_elements?.map((elem, idx2) => (
                <option key={idx2} value={elem.element}>
                  {" "}
                  {elem.element}{" "}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            {distribution.element && (
              <select
                onChange={(e) =>
                  handleDistributionChange(idx, "attr", e.target.value)
                }
                value={distribution.attr}
              >
                <option value=""> - Attr - </option>
                {elements
                  .find(
                    (elem) => elem.name === model.alt_distributions[idx].element
                  )
                  ?.data.map((attr, idx3) => (
                    <option key={idx3} value={attr.name}>
                      {" "}
                      {attr.name}{" "}
                    </option>
                  ))}
              </select>
            )}
            {distribution.attr &&
              getAltDist(
                model.alt_distributions[idx].element,
                model.alt_distributions[idx].attr
              ).type === "bool" && (
                <select
                  value={String(model.alt_distributions[idx].value) || "true"}
                  onChange={(e) =>
                    handleDistributionChange(
                      idx,
                      "value",
                      e.target.value == "true"
                    )
                  }
                >
                  <option value="true"> True </option>
                  <option value="false"> False </option>
                </select>
              )}

            {distribution.attr &&
              getAltDist(
                model.alt_distributions[idx].element,
                model.alt_distributions[idx].attr
              ).type === "text" && (
                <select
                  value={model.alt_distributions[idx].value}
                  onChange={(e) =>
                    handleDistributionChange(idx, "value", e.target.value)
                  }
                >
                  <option value=""> - Val - </option>
                  {getAltDist(
                    model.alt_distributions[idx].element,
                    model.alt_distributions[idx].attr
                  ).value.map((variation, idx4) => (
                    <option key={idx4} value={variation.option}>
                      {" "}
                      {variation.option}{" "}
                    </option>
                  ))}
                </select>
              )}

            {distribution.attr &&
              getAltDist(
                model.alt_distributions[idx].element,
                model.alt_distributions[idx].attr
              ).type === "number" && (
                <>
                  <select
                    value={model.alt_distributions[idx].condition || "="}
                    onChange={(e) =>
                      handleDistributionChange(idx, "condition", e.target.value)
                    }
                  >
                    <option value="="> = </option>
                    <option value=">"> {">"} </option>
                    <option value="<"> {"<"} </option>
                  </select>

                  <input
                    type="number"
                    value={model.alt_distributions[idx].value || 0}
                    onChange={(e) =>
                      handleDistributionChange(
                        idx,
                        "value",
                        parseInt(e.target.value)
                      )
                    }
                  />
                </>
              )}
          </div>
          <InputLabel> Distribution </InputLabel>
          <select
            value={model.alt_distributions[idx].distribution || "Uniform"}
            onChange={(e) =>
              handleDistributionChange(idx, "distribution", e.target.value)
            }
          >
            <option value="Uniform">Uniform</option>
            <option value="Exponential">Exponential</option>
            <option value="Normal">Normal</option>
            <option value="Fixed">Fixed</option>
          </select>

          {model.alt_distributions[idx].distribution == "Uniform" && (
            <>
              <InputLabel>Parameter a</InputLabel>
              <input
                type="text"
                value={model.alt_distributions[idx].a ?? 1}
                onChange={(e) =>
                  handleDistributionChange(idx, "a", e.target.value)
                }
                onBlur={() => {
                  const rawVal = model.alt_distributions[idx].a;
                  const floatVal = parseFloat(rawVal);
                  if (
                    isNaN(floatVal) ||
                    (floatVal === model.alt_distributions[idx].b &&
                      floatVal == 0)
                  ) {
                    handleDistributionChange(idx, "a", 1);
                  } else {
                    handleDistributionChange(idx, "a", floatVal);
                  }
                }}
              />

              <InputLabel>Parameter b</InputLabel>
              <input
                type="text"
                value={model.alt_distributions[idx].b ?? 1}
                onChange={(e) =>
                  handleDistributionChange(idx, "b", e.target.value)
                }
                onBlur={() => {
                  const rawVal = model.alt_distributions[idx].b;
                  const floatVal = parseFloat(rawVal);
                  if (
                    isNaN(floatVal) ||
                    (floatVal === model.alt_distributions[idx].a &&
                      floatVal == 0)
                  ) {
                    handleDistributionChange(idx, "b", 1);
                  } else {
                    handleDistributionChange(idx, "b", floatVal);
                  }
                }}
              />
            </>
          )}

          {model.alt_distributions[idx].distribution == "Exponential" && (
            <>
              <InputLabel>Parameter λ</InputLabel>
              <input
                type="text"
                value={model.alt_distributions[idx].lambda ?? 1}
                onChange={(e) =>
                  handleDistributionChange(idx, "lambda", e.target.value)
                }
                onBlur={() => {
                  const rawVal = model.alt_distributions[idx].lambda;
                  const floatVal = parseFloat(rawVal);

                  if (isNaN(floatVal) || floatVal <= 0) {
                    handleDistributionChange(idx, "lambda", 1);
                  } else {
                    handleDistributionChange(idx, "lambda", floatVal);
                  }
                }}
              />
            </>
          )}

          {model.alt_distributions[idx].distribution == "Normal" && (
            <>
              <InputLabel>Parameter μ</InputLabel>
              <input
                type="text"
                value={model.alt_distributions[idx].mu ?? 1}
                onChange={(e) =>
                  handleDistributionChange(idx, "mu", e.target.value)
                }
                onBlur={() => {
                  const rawVal = model.alt_distributions[idx].mu;
                  const floatVal = parseFloat(rawVal);

                  if (isNaN(floatVal) || floatVal <= 0) {
                    handleDistributionChange(idx, "mu", 1);
                  } else {
                    handleDistributionChange(idx, "mu", floatVal);
                  }
                }}
              />

              <InputLabel>Parameter σ</InputLabel>
              <input
                type="text"
                value={model.alt_distributions[idx].sigma ?? 1}
                onChange={(e) =>
                  handleDistributionChange(idx, "sigma", e.target.value)
                }
                onBlur={() => {
                  const rawVal = model.alt_distributions[idx].sigma;
                  const floatVal = parseFloat(rawVal);

                  if (isNaN(floatVal) || floatVal <= 0) {
                    handleDistributionChange(idx, "sigma", 1);
                  } else {
                    handleDistributionChange(idx, "sigma", floatVal);
                  }
                }}
              />
            </>
          )}

          {model.alt_distributions[idx].distribution == "Fixed" && (
            <>
              <InputLabel>Time</InputLabel>
              <input
                type="text"
                value={model.alt_distributions[idx].fixed_time ?? 1}
                onChange={(e) =>
                  handleDistributionChange(idx, "fixed_time", e.target.value)
                }
                onBlur={() => {
                  const rawVal = model.alt_distributions[idx].fixed_time;
                  const floatVal = parseFloat(rawVal);

                  if (isNaN(floatVal) || floatVal <= 0) {
                    handleDistributionChange(idx, "fixed_time", 1);
                  } else {
                    handleDistributionChange(idx, "fixed_time", floatVal);
                  }
                }}
              />
            </>
          )}
          <hr />
        </div>
      ))}

      {/* === Dynamic Inputs Section === */}
      <h4>Input Elements</h4>
      <div style={{ marginBottom: 8 }}>
        <Button onClick={handleAddInput}>+ Add Input Element</Button>
      </div>

      {editingInputs.map((input, i) => (
        <>
          <div
            key={i}
            style={{
              margin: "1rem 0",
              padding: "0.5rem",
              border: "1px solid #ccc",
            }}
          >
            <p>
              Input {i + 1}: {input.element}
            </p>
          </div>
          <div style={{ marginBottom: 8 }}>
            <Button onClick={() => handleRemoveInput(i)}>
              - Remove Input Element
            </Button>
          </div>
        </>
      ))}

      {/* Output section */}

      <h4>Output Elements</h4>
      <div style={{ marginBottom: 8 }}>
        <Button onClick={handleAddOutput}>+ Add Output Element</Button>
      </div>

      <>
        <hr />
        {editingOutputs.map((output, index1) => (
          <>
            <div style={{ display: "flex", gap: "8px", marginBottom: "4px" }}>
              <p>
                {" "}
                {model.variant === "Transformer"
                  ? "Transforming"
                  : "Consumer Output"}{" "}
              </p>
              <select
                value={editingOutputs[index1].element}
                onChange={(e) =>
                  handleTransformerChange(index1, e.target.value)
                }
              >
                <option value=""> - Select Output - </option>
                {model.variant === "Transformer"
                  ? editingInputs.map((e, index2) => (
                      <option key={index2} value={e.element}>
                        {" "}
                        {e.element}{" "}
                      </option>
                    ))
                  : elements.map((e, index2) => (
                      <option key={index2} value={e.name}>
                        {" "}
                        {e.name}{" "}
                      </option>
                    ))}
              </select>
            </div>

            {output.attrs.map((attr, idx) => {
              if (attr.type == "bool") {
                return (
                  <div
                    style={{ display: "flex", gap: "8px", marginBottom: "4px" }}
                  >
                    <p> {attr.name} </p>
                    <select
                      value={editingOutputs[index1].attrs[idx].value}
                      onChange={(e) =>
                        handleOutputChange(
                          index1,
                          idx,
                          "bool",
                          e.target.value === "true"
                        )
                      }
                    >
                      <option value={true}> True </option>
                      <option value={false}> False </option>
                    </select>
                  </div>
                );
              }

              if (attr.type == "number") {
                return (
                  <div
                    style={{ display: "flex", gap: "8px", marginBottom: "4px" }}
                  >
                    <p> {attr.name} </p>
                    <input
                      type="number"
                      value={editingOutputs[index1].attrs[idx].value}
                      onChange={(e) =>
                        handleOutputChange(
                          index1,
                          idx,
                          "number",
                          parseFloat(e.target.value)
                        )
                      }
                    />
                  </div>
                );
              }

              if (attr.type == "text") {
                return (
                  <>
                    <p> {attr.name} </p>
                    {attr.value.map((variation, idx2) => (
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          marginBottom: "4px",
                        }}
                      >
                        <p> {variation.option} </p>
                        <input
                          type="number"
                          step="0.01"
                          value={
                            editingOutputs[index1].attrs[idx].value[idx2].prob
                          }
                          onChange={(e) =>
                            handleVariationChange(
                              index1,
                              idx,
                              idx2,
                              parseFloat(e.target.value),
                              "prob"
                            )
                          }
                        />
                      </div>
                    ))}
                  </>
                );
              }
            })}

            <InputLabel>Requirements</InputLabel>
            {editingInputs.map((inp, j) => (
              <div
                key={j}
                style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
              >
                <span>{inp.element || `Input ${j + 1}`}</span>
                <input
                  type="number"
                  min="0"
                  value={output.requirements[j] ?? 0}
                  onChange={(e) =>
                    handleRequirementChange(
                      index1,
                      j,
                      parseInt(e.target.value) || 0
                    )
                  }
                />
              </div>
            ))}

            {editingOutputs.length > 1 && (
              <Button
                style={{ marginTop: 6, color: "red" }}
                onClick={() => handleRemoveOutput(index1)}
              >
                Remove Output
              </Button>
            )}

            <hr />
          </>
        ))}
      </>

      {/* === Sensors === */}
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
      <Button onClick={addSensor}>Add</Button>

      {/* === Fails === */}
      <InputLabel>Fails</InputLabel>
      <Button onClick={addFail}>Add</Button>
    </div>
  );
}
