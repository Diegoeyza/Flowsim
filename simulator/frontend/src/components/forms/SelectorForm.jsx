import { InputLabel } from "@mui/material";

export default function SelectorForm({model, setModels, setNodes }){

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
            strategy: updatedModel.strategy,
            inputs: updatedModel.inputs,
            outputs: updatedModel.outputs,
            name: updatedModel.name,
          },
          // force React Flow to detect a change
          // by providing a new object reference
        };
      })
    );

    };

    return(
        <div style={{ padding: 8, border: "1px solid #ddd" }}>
        <h3>Selector Settings</h3>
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
            <option value="Priority">Priority</option>
            <option value="Order">Order</option>
        </select>

        <InputLabel>Inputs</InputLabel>
        <input
            type="number"
            value={model.inputs}
            onChange={(e) => handleChange("inputs", parseInt(e.target.value))}
        />

        <InputLabel>Outputs</InputLabel>
        <input
            type="number"
            value={model.outputs}
            onChange={(e) => handleChange("outputs", parseInt(e.target.value))}
        />
        </div>
    );
}