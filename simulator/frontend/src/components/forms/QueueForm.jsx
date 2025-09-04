import { InputLabel } from "@mui/material";

export default function QueueForm({ model, setModels, setNodes }) {

  const handleChange = (field, value) => {
    // Create updated model
    const updatedModel = { ...model, [field]: value };

    // Update internal model
    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Queue Settings</h3>
      <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
        />
        
      <InputLabel>Strategy</InputLabel>
      <select
        value={model.strategy}
        onChange={(e) => handleChange("strategy", e.target.value)}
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
        onChange={(e) => handleChange("capacity", e.target.value)}
      />

      <InputLabel>Inputs</InputLabel>
      <input
        type="number"
        value={model.inputs}
        onChange={(e) => handleChange("inputs", e.target.value)}
      />

      <InputLabel>Outputs</InputLabel>
      <input
        type="number"
        value={model.outputs}
        onChange={(e) => handleChange("outputs", e.target.value)}
      />
    </div>
  );
}
