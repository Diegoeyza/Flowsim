import { InputLabel } from "@mui/material";

export default function OutputForm({ model, setModels, setNodes }) {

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
      <h3>Output Settings</h3>
      <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
        />
        
      <InputLabel>Inputs</InputLabel>
      <input
        type="number"
        value={model.inputs}
        onChange={(e) => handleChange("inputs", e.target.value)}
      />

    </div>
  );
}
