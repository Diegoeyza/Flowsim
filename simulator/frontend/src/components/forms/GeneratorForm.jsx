import { InputLabel } from "@mui/material";


export default function GeneratorForm({ model, setModels, setNodes }) {
  const handleChange = (field, value) => {
    // Create updated model
    const updatedModel = { ...model, [field]: value };

    // Update internal model
    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));

    // Update node data for React Flow
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id !== model.id) return n;
        return {
          ...n,
          data: {
            ...n.data,
            element: updatedModel.element,
            ammountDisplay:
              updatedModel.limited === false ? "∞" : updatedModel.ammount ?? 0,
          },
          // force React Flow to detect a change
          // by providing a new object reference
        };
      })
    );
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Generator Settings</h3>

      <InputLabel>Element</InputLabel>
      <input
        type="text"
        value={model.element}
        onChange={(e) => handleChange("element", e.target.value)}
      />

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

      <InputLabel>Distribution</InputLabel>
      <select
        value={model.distribution}
        onChange={(e) => handleChange("distribution", e.target.value)}
      >
        <option value="uniform">Uniform</option>
        <option value="exponential">Exponential</option>
        <option value="normal">Normal</option>
        <option value="fixed">Fixed</option>
      </select>
    </div>
  );
}
