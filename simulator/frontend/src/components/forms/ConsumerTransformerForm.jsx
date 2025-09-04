import { InputLabel } from "@mui/material";

export default function ConsumerTransformerForm({model, setModels, setNodes }){

    const handleChange = (field, value) => {
        // Create updated model
        const updatedModel = { ...model, [field]: value };

        // Update internal model
        setModels((m) => ({
        ...m,
        [model.id]: updatedModel,
        }));
    };

    return(
        <div style={{ padding: 8, border: "1px solid #ddd" }}>
        <h3>Consumer/Transformer Settings</h3>
        <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
        />

        <InputLabel>Output element</InputLabel>
        <input
            type="text"
            value={model.output_element}
            onChange={(e) => handleChange("output_element", e.target.value)
            }
        />

        <InputLabel>Distribution</InputLabel>
        <select
            value={model.time_distribution}
            onChange={(e) => handleChange("time_distribution", e.target.value)}
        >
            <option value="uniform">Uniform</option>
            <option value="exponential">Exponential</option>
            <option value="normal">Normal</option>
            <option value="fixed">Fixed</option>
        </select>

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