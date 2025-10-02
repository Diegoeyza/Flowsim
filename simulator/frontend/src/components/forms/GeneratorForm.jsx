import { InputLabel, Button } from "@mui/material";
import * as sf from "../models/sensorsFailsMap";
import { useState } from "react";

export default function GeneratorForm({
  model,
  setModels,
  setNodes,
  elements,
}) {
  const currentSensors = model.sensors.map((sensor) => sensor.type);
  const [sensorSelection, setSensorSelection] = useState("Counter");

  const handleVariationChange = (idx, idx2, val) => {
    let updatedVariations = model.attrs[idx].value.map((variation) => ({
      ...variation,
    }));
    updatedVariations[idx2].prob = val;

    let updatedAttrs = model.attrs.map((obj) => ({ ...obj }));
    updatedAttrs[idx] = { ...updatedAttrs[idx], value: updatedVariations };

    const updatedModel = { ...model, attrs: updatedAttrs };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  const handleAttrChange = (idx, val) => {
    let updatedAttrs = model.attrs.map((obj) => ({ ...obj }));
    updatedAttrs[idx] = { ...updatedAttrs[idx], value: val };

    const updatedModel = { ...model, attrs: updatedAttrs };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  const handleElementChange = (idx) => {
    let updatedModel = {};

    if (idx !== 0) {
      const element = elements.find((element) => element.id === idx);
      updatedModel = {
        ...model,
        element_id: idx,
        element: element.name,
        attrs: element.data.map((obj) => ({ ...obj })),
      };
    } else {
      updatedModel = { ...model, element_id: 0, element: "", attrs: [] };
    }
    //console.log(updatedModel)
    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));

    setNodes((nds) =>
      nds.map((n) => {
        if (n.id !== model.id) return n;
        return {
          ...n,
          data: {
            ...n.data,
            element: updatedModel.element,
          },
        };
      })
    );
  };

  const handleChange = (field, value) => {
    // Create updated model
    const updatedModel = { ...model, [field]: value };
    console.log(updatedModel)

    // Update internal model
    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));

    // update node data for React Flow
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id !== model.id) return n;
        return {
          ...n,
          data: {
            ...n.data,
            name: updatedModel.name,
            element: updatedModel.element,
            element_type: updatedModel.element,
            ammountDisplay:
              updatedModel.limited === false ? "∞" : updatedModel.ammount ?? 0,
            sensors: updatedModel.sensors,
            on_demand: updatedModel.on_demand,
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

      <InputLabel>Name</InputLabel>
      <input
        type="text"
        value={model.name}
        onChange={(e) => handleChange("name", e.target.value)}
      />

      <InputLabel>Element</InputLabel>
      <select
        value={model.element_id}
        onChange={(e) => {
          handleElementChange(parseInt(e.target.value));
        }}
      >
        <option value="0"> - Select - </option>
        {elements.map((element, idx) => (
          <option key={idx} value={element.id}>
            {" "}
            {element.name}{" "}
          </option>
        ))}
      </select>

      <InputLabel>On Demand</InputLabel>
      <select
        value={model.on_demand ? "true" : "false"}
        onChange={(e) => handleChange("on_demand", e.target.value === "true")}
      >
        <option value="true">True</option>
        <option value="false">False</option>
      </select>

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

      {model.on_demand === false && (
        <>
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
                    (floatVal === model.b && floatVal == 0) || floatVal < 0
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
                    (floatVal === model.a && floatVal == 0) || floatVal < 0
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
                    handleChange("mu", 0); // default fallback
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

                  // σ must be > 0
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
        </>
      )}

      {(!!model.attrs?.[0]?.name) && (
        <>
          <InputLabel>Attributes</InputLabel>
          <hr />

          {model.attrs.map((attr, idx) => {
            if (attr.type === "bool") {
              return (
                <div
                  key={idx}
                  style={{ display: "flex", gap: "8px", marginBottom: "4px" }}
                >
                  <p>{attr.name}</p>
                  <select
                    value={model.attrs[idx].value}
                    onChange={(e) =>
                      handleAttrChange(idx, e.target.value === "true")
                    }
                  >
                    <option value={true}>True</option>
                    <option value={false}>False</option>
                  </select>
                </div>
              );
            }

            if (attr.type === "number") {
              return (
                <div
                  key={idx}
                  style={{ display: "flex", gap: "8px", marginBottom: "4px" }}
                >
                  <p>{attr.name}</p>
                  <input
                    type="number"
                    value={model.attrs[idx].value}
                    onChange={(e) =>
                      handleAttrChange(idx, parseFloat(e.target.value))
                    }
                  />
                </div>
              );
            }

            if (attr.type === "text") {
              return (
                <div key={idx}>
                  <p>{attr.name}</p>
                  {attr.value.map((variation, idx2) => (
                    <div
                      key={idx2}
                      style={{
                        display: "flex",
                        gap: "8px",
                        marginBottom: "4px",
                      }}
                    >
                      <p>{variation.option}</p>
                      <input
                        type="number"
                        step="0.01"
                        value={model.attrs[idx].value[idx2].prob}
                        onChange={(e) =>
                          handleVariationChange(
                            idx,
                            idx2,
                            parseFloat(e.target.value),
                            attr.type
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              );
            }

            return null;
          })}

          <hr />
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

          const remainingSensors = [
            "Counter",
            "Flow",
            "OnPercentage",
            "FunctioningPercentage",
          ].filter((s) => !newSensorsArray.map((s) => s.type).includes(s));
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
