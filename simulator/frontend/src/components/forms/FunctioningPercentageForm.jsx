import { InputLabel, Button } from "@mui/material";
import { useState } from "react";

export default function FunctioningPercentageForm({ sensor, model, setModels, setNodes  }) {
  
  const handleRemove = () => {
    const updatedSensors = model.sensors.filter((s) => s.id !== sensor.id);

    const updatedModel = { ...model, sensors: updatedSensors };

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
            sensors: updatedModel.sensors,
          },
          // force React Flow to detect a change
          // by providing a new object reference
        };
      })
    );

  };

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Functioning Percentage Sensor</h3>

      <p>{sensor.percentage}%</p>

      <Button onClick={handleRemove}>Remove sensor</Button>
    </div>
  );
}
