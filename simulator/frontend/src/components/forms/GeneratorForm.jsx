import { InputLabel } from "@mui/material";

export default function GeneratorForm({ model, setModels }) {
  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Generator Settings</h3>
      <InputLabel>Interval (ms)</InputLabel>
      <input
        type="number"
        value={model.interval}
        onChange={(e) =>
          setModels((m) => ({
            ...m,
            [model.id]: { ...model, interval: parseInt(e.target.value, 10) }
          }))
        }
      />
      <InputLabel>Distribution</InputLabel>
      <select
        value={model.distribution}
        onChange={(e) =>
          setModels((m) => ({
            ...m,
            [model.id]: { ...model, distribution: e.target.value }
          }))
        }
      >
        <option value="uniform">Uniform</option>
        <option value="exponential">Exponential</option>
        <option value="normal">Normal</option>
        <option value="fixed">Fixed</option>
      </select>
    </div>
  );
}
