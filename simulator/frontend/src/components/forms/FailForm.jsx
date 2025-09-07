import { InputLabel, Button } from "@mui/material";
import { useState } from "react";

export default function FailForm({ fail, model, setModels, setNodes }) {

  const handleRemove = () => {
    const updatedFails = model.fails.filter((s) => s.id !== fail.id);

    const updatedModel = { ...model, fails: updatedFails };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));

    setNodes((nds) =>
      nds.map((n) => {
        if (n.id !== model.id) return n;
        return {
          ...n,
          data: {
            ...n.data,
            fails: updatedModel.fails,
          },
          // force React Flow to detect a change
          // by providing a new object reference
        };
      })
    );

  };

  const handleChange = (type, val) => {

    const updatedFails = model.fails.map((s) => {
      if (s.id === fail.id) {
        return {
          ...s,
          [type]: [val]
        };
      }
      return s;
    });

    const updatedModel = { ...model, fails: updatedFails };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Fail</h3>
      <div>
        <InputLabel>Activation Distribution</InputLabel>
        <select
          value={fail.activation_dist}
          onChange={(e) => handleChange("activation_dist", e.target.value)}
        >
          <option value="uniform">Uniform</option>
          <option value="exponential">Exponential</option>
          <option value="normal">Normal</option>
          <option value="fixed">Fixed</option>
        </select>
      </div>

      {fail.activation_dist == "fixed" && (
        <div>
          <InputLabel>Activation Time</InputLabel>
          <input
            type="text"
            value={fail.activation}
            onChange={(e) => handleChange("activation", e.target.value)}
          />
        </div>
      )}

      <div>
        <InputLabel>Duration Distribution</InputLabel>
        <select
          value={fail.duration_dist}
          onChange={(e) => handleChange("duration_dist", e.target.value)}
        >
          <option value="uniform">Uniform</option>
          <option value="exponential">Exponential</option>
          <option value="normal">Normal</option>
          <option value="fixed">Fixed</option>
        </select>
      </div>

      {fail.duration_dist == "fixed" && (
        <div>
          <InputLabel>Duration Time</InputLabel>
          <input
            type="text"
            value={fail.duration}
            onChange={(e) => handleChange("duration", e.target.value)}
          />
        </div>
      )}

      <Button onClick={handleRemove}>Remove sensor</Button>
      {console.log(fail)}
    </div>
  );
}
