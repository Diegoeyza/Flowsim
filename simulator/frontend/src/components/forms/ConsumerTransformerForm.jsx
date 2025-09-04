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

        // Update node data for React Flow
        setNodes((nds) =>
            nds.map((n) => {
                if (n.id !== model.id) return n;
                return {
                ...n,
                data: {
                    ...n.data,
                    inputs: updatedModel.inputs,
                    outputs: updatedModel.outputs,
                    output_element: updatedModel.output_element,
                    time_distribution: updatedModel.time_distribution,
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
            <option value="Uniform">Uniform</option>
            <option value="Exponential">Exponential</option>
            <option value="Normal">Normal</option>
            <option value="Fixed">Fixed</option>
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