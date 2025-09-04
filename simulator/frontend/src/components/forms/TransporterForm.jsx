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
    
    // Update node data for React Flow
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id !== model.id) return n;
        return {
          ...n,
          data: {
            ...n.data,
            mode: updatedModel.mode,
            travel_time_distribution: updatedModel.travel_time_distribution,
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
        <option value="Uniform">Uniform</option>
        <option value="Exponential">Exponential</option>
        <option value="Normal">Normal</option>
        <option value="Fixed">Fixed</option>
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
                    onChange={(e) => handleChange("continuous_max_time", parseInt(e.target.value))}
                />
            </>
        )}

        {model.mode == "Mobile" && (
            <>
                <InputLabel>Max capacity</InputLabel>
                <input
                    type="number"
                    value={model.mobile_max_capacity}
                    onChange={(e) => handleChange("mobile_max_capacity", parseInt(e.target.value))}
                />
                <InputLabel>Time before transport</InputLabel>
                <input
                    type="number"
                    value={model.mobile_max_time}
                    onChange={(e) => handleChange("mobile_max_time", parseInt(e.target.value))}
                />
            </>
        )}
        </div>
    );
}