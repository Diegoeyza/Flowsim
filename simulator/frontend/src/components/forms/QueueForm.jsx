import { InputLabel } from "@mui/material";

export default function QueueForm({ model, setModels }) {
  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Queue Settings</h3>
      <InputLabel>Strategy</InputLabel>
      <select
        value={model.strategy}
        onChange={(e) =>
          setModels((m) => ({
            ...m,
            [model.id]: { ...model, strategy: e.target.value }
          }))
        }
      >
        <option value="FIFO">FIFO</option>
        <option value="LIFO">LIFO</option>
        <option value="random">Random</option>
        <option value="priority">Priority</option>
      </select>

      <InputLabel>Capacity</InputLabel>
      <input
        type="number"
        value={model.capacity === Infinity ? "" : model.capacity}
        onChange={(e) => {
          const val = e.target.value === "" ? Infinity : parseInt(e.target.value, 10);
          setModels((m) => ({
            ...m,
            [model.id]: { ...model, capacity: val }
          }));
        }}
      />
    </div>
  );
}
