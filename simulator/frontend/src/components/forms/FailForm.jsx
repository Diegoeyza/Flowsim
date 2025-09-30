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
          [type]: val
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
              value={fail.activation_a ?? 0}
              onChange={(e) =>
                  handleChange("activation_a", parseFloat(e.target.value))
              }
              />

              <InputLabel>Parameter b</InputLabel>
              <input
              type="number"
              value={fail.activation_b ?? 0}
              onChange={(e) =>
                  handleChange("activation_b", parseFloat(e.target.value))
              }
              />
          </>
      )}

      {fail.activation_distribution == "Exponential" && (
          <>
              <InputLabel>Parameter λ</InputLabel>
              <input
              type="number"
              value={fail.activation_lambda ?? 0}
              onChange={(e) =>
                  handleChange("activation_lambda", parseFloat(e.target.value))
              }
              />
          </>
      )}

      {fail.activation_distribution == "Normal" && (
          <>
              <InputLabel>Parameter μ</InputLabel>
              <input
              type="number"
              value={fail.activation_mu ?? 0}
              onChange={(e) =>
                  handleChange("activation_mu", parseFloat(e.target.value))
              }
              />

              <InputLabel>Parameter σ</InputLabel>
              <input
              type="number"
              value={fail.activation_sigma ?? 0}
              onChange={(e) =>
                  handleChange("activation_sigma", parseFloat(e.target.value))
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
              value={fail.activation_fixed_time ?? 0}
              onChange={(e) =>
                  handleChange("activation_fixed_time", parseFloat(e.target.value))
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
              value={fail.duration_a ?? 0}
              onChange={(e) =>
                  handleChange("duration_a", parseFloat(e.target.value))
              }
              />

              <InputLabel>Parameter b</InputLabel>
              <input
              type="number"
              value={fail.duration_b ?? 0}
              onChange={(e) =>
                  handleChange("duration_b", parseFloat(e.target.value))
              }
              />
          </>
      )}

      {fail.duration_distribution == "Exponential" && (
          <>
              <InputLabel>Parameter λ</InputLabel>
              <input
              type="number"
              value={fail.duration_lambda ?? 0}
              onChange={(e) =>
                  handleChange("duration_lambda", parseFloat(e.target.value))
              }
              />
          </>
      )}

      {fail.duration_distribution == "Normal" && (
          <>
              <InputLabel>Parameter μ</InputLabel>
              <input
              type="number"
              value={fail.duration_mu ?? 0}
              onChange={(e) =>
                  handleChange("duration_mu", parseFloat(e.target.value))
              }
              />

              <InputLabel>Parameter σ</InputLabel>
              <input
              type="number"
              value={fail.duration_sigma ?? 0}
              onChange={(e) =>
                  handleChange("duration_sigma", parseFloat(e.target.value))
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
              value={fail.duration_fixed_time ?? ""}
              onChange={(e) =>
                  handleChange("duration_fixed_time", parseFloat(e.target.value))
              }
              />
          </>
      )}

      <Button onClick={handleRemove}>Remove fail</Button>
      {console.log(fail)}
    </div>
  );
}
