import { InputLabel, Button } from "@mui/material";
import { useState } from "react";

export default function CounterForm({ sensor, setModels }) {
  const model = sensor.model;

  const [sensorSelection, setSensorSelection] = useState("");

  const handleChange = () => {
    if (!sensorSelection) return;

    const updatedSensors = model.sensors.map((s) => {
      if (s.id === sensor.id) {
        return {
          ...s,
          count: {...(s.count || {}), sensorSelection: 0},
        };
      }
      return s;
    });

    const updatedModel = { ...model, sensors: updatedSensors };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));

    setSensorSelection("");
  };

  return (

    // Si esq el componente tiene inputs entonces mostrar un input select para ver cual trackear, lo mismo para outputs
    // Esto no funciona para nada, es solo para tener la idea de cmo podria verse

    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Counter Sensor</h3>
      <select
        value={sensorSelection}
        onChange={(e) => setSensorSelection(e.target.value)}
      >
        <option value="">Select output</option>
        {Array.from({ length: model.outputs }).map((_, index) => (
          <option key={index} value={`Output${index + 1}`}>
            Output {index + 1}
          </option>
        ))}
      </select>

      <Button onClick={handleChange} style={{ marginLeft: 8 }}>
        Track
      </Button>
    </div>
  );
}
