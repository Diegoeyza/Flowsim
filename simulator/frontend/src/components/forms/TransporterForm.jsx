import { InputLabel } from "@mui/material";

export default function TransporterForm({model, setModels, setNodes }){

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
        <h3>Transporter Settings</h3>
        <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
        />

        <InputLabel>Distribution</InputLabel>
        <select
        value={model.travel_time_distribution}
        onChange={(e) => handleChange("travel_time_distribution", e.target.value)}
        >
        <option value="uniform">Uniform</option>
        <option value="exponential">Exponential</option>
        <option value="normal">Normal</option>
        <option value="fixed">Fixed</option>
        </select>

        <InputLabel>Mode</InputLabel>
        <select
            value={model.mode}
            onChange={(e) => handleChange("mode", e.target.value)}
        >
            <option value="Continuous">Continuous</option>
            <option value="Mobile">Mobile</option>
        </select>
        
        {model.mode == "Continuous" && (
            <>
                <InputLabel>Min time between elements</InputLabel>
                <input
                    type="number"
                    value={model.continuous_max_time}
                    onChange={(e) => handleChange("continuous_max_time", e.target.value)}
                />
            </>
        )}

        {model.mode == "Mobile" && (
            <>
                <InputLabel>Max capacity</InputLabel>
                <input
                    type="number"
                    value={model.mobile_max_capacity}
                    onChange={(e) => handleChange("mobile_max_capacity", e.target.value)}
                />
                <InputLabel>Time before transport</InputLabel>
                <input
                    type="number"
                    value={model.mobile_max_time}
                    onChange={(e) => handleChange("mobile_max_time", e.target.value)}
                />
            </>
        )}
        </div>
    );
}