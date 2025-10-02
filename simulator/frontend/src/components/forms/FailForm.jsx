import { InputLabel, Button } from "@mui/material";

export default function FailForm({ fail, model, setModels, setNodes }) {
  const handleRemove = () => {
    const updatedFails = model.fails.filter((s) => s.id !== fail.id);
    const updatedModel = { ...model, fails: updatedFails };

    setModels((m) => ({ ...m, [model.id]: updatedModel }));

    setNodes((nds) =>
      nds.map((n) =>
        n.id !== model.id
          ? n
          : {
              ...n,
              data: { ...n.data, fails: updatedModel.fails },
            }
      )
    );
  };

  const handleChange = (field, value) => {
    const updatedFails = model.fails.map((s) =>
      s.id === fail.id ? { ...s, [field]: value } : s
    );

    const updatedModel = { ...model, fails: updatedFails };
    setModels((m) => ({ ...m, [model.id]: updatedModel }));
  };

  // ✅ Validation helper
  const validateNumber = (raw, fallback, min = null, notEqual = null) => {
    const val = parseFloat(raw);
    if (isNaN(val)) return fallback;
    if (min !== null && val < min) return fallback;
    if (notEqual !== null && val === notEqual) return fallback;
    return val;
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Fail</h3>

      {/* --- Activation Distribution --- */}
      <div>
        <InputLabel>Activation Distribution</InputLabel>
        <select
          value={fail.activation_distribution}
          onChange={(e) =>
            handleChange("activation_distribution", e.target.value)
          }
        >
          <option value="Uniform">Uniform</option>
          <option value="Exponential">Exponential</option>
          <option value="Normal">Normal</option>
          <option value="Fixed">Fixed</option>
        </select>
      </div>

      {fail.activation_distribution === "Uniform" && (
        <>
          <InputLabel>Parameter a</InputLabel>
          <input
            type="number"
            value={fail.activation_a ?? ""}
            onChange={(e) => handleChange("activation_a", e.target.value)}
            onBlur={() =>
              handleChange(
                "activation_a",
                validateNumber(fail.activation_a, 1, 0.0001)
              )
            }
          />

          <InputLabel>Parameter b</InputLabel>
          <input
            type="number"
            value={fail.activation_b ?? ""}
            onChange={(e) => handleChange("activation_b", e.target.value)}
            onBlur={() =>
              handleChange(
                "activation_b",
                validateNumber(
                  fail.activation_b,
                  1,
                  null,
                  fail.activation_a // avoid a == b
                )
              )
            }
          />
        </>
      )}

      {fail.activation_distribution === "Exponential" && (
        <>
          <InputLabel>Parameter λ</InputLabel>
          <input
            type="number"
            value={fail.activation_lambda ?? ""}
            onChange={(e) => handleChange("activation_lambda", e.target.value)}
            onBlur={() =>
              handleChange(
                "activation_lambda",
                validateNumber(fail.activation_lambda, 1, 0.0001) // must be > 0
              )
            }
          />
        </>
      )}

      {fail.activation_distribution === "Normal" && (
        <>
          <InputLabel>Parameter μ</InputLabel>
          <input
            type="number"
            value={fail.activation_mu ?? ""}
            onChange={(e) => handleChange("activation_mu", e.target.value)}
            onBlur={() =>
              handleChange(
                "activation_mu",
                validateNumber(fail.activation_mu, 1, 0.0001)
              )
            }
          />

          <InputLabel>Parameter σ</InputLabel>
          <input
            type="number"
            value={fail.activation_sigma ?? ""}
            onChange={(e) => handleChange("activation_sigma", e.target.value)}
            onBlur={() =>
              handleChange(
                "activation_sigma",
                validateNumber(fail.activation_sigma, 1, 0.0001) // σ > 0
              )
            }
          />
        </>
      )}

      {fail.activation_distribution === "Fixed" && (
        <>
          <InputLabel>Time</InputLabel>
          <input
            type="number"
            value={fail.activation_fixed_time ?? ""}
            onChange={(e) =>
              handleChange("activation_fixed_time", e.target.value)
            }
            onBlur={() =>
              handleChange(
                "activation_fixed_time",
                validateNumber(fail.activation_fixed_time, 1, 0)
              )
            }
          />
        </>
      )}

      {/* --- Duration Distribution --- */}
      <div>
        <InputLabel>Duration Distribution</InputLabel>
        <select
          value={fail.duration_distribution}
          onChange={(e) =>
            handleChange("duration_distribution", e.target.value)
          }
        >
          <option value="Uniform">Uniform</option>
          <option value="Exponential">Exponential</option>
          <option value="Normal">Normal</option>
          <option value="Fixed">Fixed</option>
        </select>
      </div>

      {fail.duration_distribution === "Uniform" && (
        <>
          <InputLabel>Parameter a</InputLabel>
          <input
            type="number"
            value={fail.duration_a ?? ""}
            onChange={(e) => handleChange("duration_a", e.target.value)}
            onBlur={() =>
              handleChange("duration_a", validateNumber(fail.duration_a, 0, 0.0001))
            }
          />

          <InputLabel>Parameter b</InputLabel>
          <input
            type="number"
            value={fail.duration_b ?? ""}
            onChange={(e) => handleChange("duration_b", e.target.value)}
            onBlur={() =>
              handleChange(
                "duration_b",
                validateNumber(fail.duration_b, 1, null, fail.duration_a)
              )
            }
          />
        </>
      )}

      {fail.duration_distribution === "Exponential" && (
        <>
          <InputLabel>Parameter λ</InputLabel>
          <input
            type="number"
            value={fail.duration_lambda ?? ""}
            onChange={(e) => handleChange("duration_lambda", e.target.value)}
            onBlur={() =>
              handleChange(
                "duration_lambda",
                validateNumber(fail.duration_lambda, 1, 0.0001)
              )
            }
          />
        </>
      )}

      {fail.duration_distribution === "Normal" && (
        <>
          <InputLabel>Parameter μ</InputLabel>
          <input
            type="number"
            value={fail.duration_mu ?? ""}
            onChange={(e) => handleChange("duration_mu", e.target.value)}
            onBlur={() =>
              handleChange("duration_mu", validateNumber(fail.duration_mu, 0, 0.0001))
            }
          />

          <InputLabel>Parameter σ</InputLabel>
          <input
            type="number"
            value={fail.duration_sigma ?? ""}
            onChange={(e) => handleChange("duration_sigma", e.target.value)}
            onBlur={() =>
              handleChange(
                "duration_sigma",
                validateNumber(fail.duration_sigma, 1, 0.0001)
              )
            }
          />
        </>
      )}

      {fail.duration_distribution === "Fixed" && (
        <>
          <InputLabel>Time</InputLabel>
          <input
            type="number"
            value={fail.duration_fixed_time ?? ""}
            onChange={(e) =>
              handleChange("duration_fixed_time", e.target.value)
            }
            onBlur={() =>
              handleChange(
                "duration_fixed_time",
                validateNumber(fail.duration_fixed_time, 1, 0)
              )
            }
          />
        </>
      )}

      <Button onClick={handleRemove}>Remove fail</Button>
    </div>
  );
}
