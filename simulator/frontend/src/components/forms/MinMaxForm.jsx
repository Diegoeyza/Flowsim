import { InputLabel, Button } from "@mui/material";
import { useState } from "react";

export default function MinMaxForm({ sensor, model, setModels }) {
  
  const handleRemove = () => {
    const updatedSensors = model.sensors.filter((s) => s.id !== sensor.id);

    const updatedModel = { ...model, sensors: updatedSensors };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>MinMax Sensor</h3>

      <p>Max: {sensor.max}</p>
      <p>Min: {sensor.min}</p>

      <Button onClick={handleRemove}>Remove sensor</Button>
    </div>
  );
}
