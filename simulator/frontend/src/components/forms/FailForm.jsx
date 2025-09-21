import { InputLabel, Button } from "@mui/material";
import { useState } from "react";

export default function FailForm({ fail, model, setModels, setNodes }) {

  const handleRemove = () => {
    const updatedFails = model.fails.filter((s) => s.id !== fail.id);

    const updatedModel = { ...model, fails: updatedFails };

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
            fails: updatedModel.fails,
          },
          // force React Flow to detect a change
          // by providing a new object reference
        };
      })
    );

  };

  const handleChange = (type, val) => {

    const updatedFails = model.fails.map((s) => {
      if (s.id === fail.id) {
        return {
          ...s,
          [type]: [val]
        };
      }
      return s;
    });

    const updatedModel = { ...model, fails: updatedFails };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Fail</h3>
      <div>
        <InputLabel>Activation Distribution</InputLabel>
        <select
          value={fail.activation_distribution}
          onChange={(e) => handleChange("activation_distribution", e.target.value)}
        >
          <option value="Uniform">Uniform</option>
          <option value="Exponential">Exponential</option>
          <option value="Normal">Normal</option>
          <option value="Fixed">Fixed</option>
        </select>
      </div>

      {fail.activation_distribution == "Uniform" && (
          <>
              <InputLabel>Parameter a</InputLabel>
              <input
              type="number"
              value={model.activation_a ?? ""}
              onChange={(e) =>
                  handleChange("activation_a", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />

              <InputLabel>Parameter b</InputLabel>
              <input
              type="number"
              value={model.activation_b ?? ""}
              onChange={(e) =>
                  handleChange("activation_b", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />
          </>
      )}

      {fail.activation_distribution == "Exponential" && (
          <>
              <InputLabel>Parameter λ</InputLabel>
              <input
              type="number"
              value={model.activation_lambda ?? ""}
              onChange={(e) =>
                  handleChange("activation_lambda", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />
          </>
      )}

      {fail.activation_distribution == "Normal" && (
          <>
              <InputLabel>Parameter μ</InputLabel>
              <input
              type="number"
              value={model.activation_mu ?? ""}
              onChange={(e) =>
                  handleChange("activation_mu", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />

              <InputLabel>Parameter σ</InputLabel>
              <input
              type="number"
              value={model.activation_sigma ?? ""}
              onChange={(e) =>
                  handleChange("activation_sigma", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />
          </>
      )}

      {fail.activation_distribution == "Fixed" && (
          <>
              <InputLabel>Time</InputLabel>
              <input
              type="number"
              min="0"
              value={model.activation_fixed_time ?? ""}
              onChange={(e) =>
                  handleChange("activation_fixed_time", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />
          </>
      )}

      <div>
        <InputLabel>Duration Distribution</InputLabel>
        <select
          value={fail.duration_distribution}
          onChange={(e) => handleChange("duration_distribution", e.target.value)}
        >
          <option value="Uniform">Uniform</option>
          <option value="Exponential">Exponential</option>
          <option value="Normal">Normal</option>
          <option value="Fixed">Fixed</option>
        </select>
      </div>

      {fail.duration_distribution == "Uniform" && (
          <>
              <InputLabel>Parameter a</InputLabel>
              <input
              type="number"
              value={model.duration_a ?? ""}
              onChange={(e) =>
                  handleChange("duration_a", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />

              <InputLabel>Parameter b</InputLabel>
              <input
              type="number"
              value={model.duration_b ?? ""}
              onChange={(e) =>
                  handleChange("duration_b", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />
          </>
      )}

      {fail.duration_distribution == "Exponential" && (
          <>
              <InputLabel>Parameter λ</InputLabel>
              <input
              type="number"
              value={model.duration_lambda ?? ""}
              onChange={(e) =>
                  handleChange("duration_lambda", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />
          </>
      )}

      {fail.duration_distribution == "Normal" && (
          <>
              <InputLabel>Parameter μ</InputLabel>
              <input
              type="number"
              value={model.duration_mu ?? ""}
              onChange={(e) =>
                  handleChange("duration_mu", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />

              <InputLabel>Parameter σ</InputLabel>
              <input
              type="number"
              value={model.duration_sigma ?? ""}
              onChange={(e) =>
                  handleChange("duration_sigma", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />
          </>
      )}

      {fail.duration_distribution == "Fixed" && (
          <>
              <InputLabel>Time</InputLabel>
              <input
              type="number"
              min="0"
              value={model.duration_fixed_time ?? ""}
              onChange={(e) =>
                  handleChange("duration_fixed_time", e.target.value === "" ? 0 : parseInt(e.target.value))
              }
              />
          </>
      )}

      <Button onClick={handleRemove}>Remove fail</Button>
      {console.log(fail)}
    </div>
  );
}
