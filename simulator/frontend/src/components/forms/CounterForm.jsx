import { InputLabel, Button } from "@mui/material";
import { useState } from "react";

export default function CounterForm({ sensor, model, setModels, setNodes }) {

  const [inputSelection, setInputSelection] = useState("");
  const [outputSelection, setOutputSelection] = useState("");
  console.log(sensor)
  const tracked = Object.keys(sensor.counts || {});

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

  const handleRemoveTrack = (key) => {
    const updatedSensors = model.sensors.map((s) => {
      if (s.id === sensor.id) {
        const { [key]: _, ...restCounts } = s.counts || {};
        return {
          ...s,
          counts: restCounts,
        };
      }
      return s;
    });

    const updatedModel = { ...model, sensors: updatedSensors };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  const handleChange = (type) => {

    let selection;

    if (type == "Input"){
      selection = inputSelection;
      if (!inputSelection) return;
    }
    else{
      selection = outputSelection;
      if (!outputSelection) return;
    }

    const updatedSensors = model.sensors.map((s) => {
      if (s.id === sensor.id) {
        return {
          ...s,
          counts: {...(s.counts || {}), [selection]: 0},
        };
      }
      return s;
    });

    const updatedModel = { ...model, sensors: updatedSensors };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  };

  const handleTimeChange = (type, val) => {

    const updatedSensors = model.sensors.map((s) => {
      if (s.id === sensor.id) {
        return {
          ...s,
          [type]: val,
        };
      }
      return s;
    });

    const updatedModel = { ...model, sensors: updatedSensors };

    setModels((m) => ({
      ...m,
      [model.id]: updatedModel,
    }));
  }

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Counter Sensor</h3>

      <InputLabel> Starting Time </InputLabel>
      <input type='number' value={sensor.time_start} onChange={(e) => handleTimeChange('time_start', e.target.value)}></input>

      <InputLabel> Ending Time </InputLabel>
      <input type='number' value={sensor.time_stop} onChange={(e) => handleTimeChange('time_stop', e.target.value)}></input>

      {model.inputs > 0 && (
        <div>
        <select value={inputSelection} onChange={(e) => setInputSelection(e.target.value)}>

          <option value="">Select input</option>
          {Array.from({ length: model.inputs })
          .map((_, index) => `Input-${index + 1}`)
          .filter((name) => !tracked.includes(name))
          .map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <Button onClick={() => {handleChange("Input")}} style={{ marginLeft: 8 }}>
          Track
        </Button>
        </div>
      )}

      {model.outputs > 0 && (
        <div>
        <select value={outputSelection} onChange={(e) => setOutputSelection(e.target.value)}>
          
          <option value="">Select output</option>
          {Array.from({ length: model.outputs })
          .map((_, index) => `Output-${index + 1}`)
          .filter((name) => !tracked.includes(name))
          .map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <Button onClick={() => {handleChange("Output")}} style={{ marginLeft: 8 }}>
          Track
        </Button>
        </div>
      )}
      <div>
        {Object.entries(sensor.counts).map(([key, val]) => (
          <div key={key}>
            <span>Tracking {key}: {val}</span>
            <Button onClick={() => {handleRemoveTrack(key)}}>Untrack</Button>
          </div>
        ))}
      </div>
      <Button onClick={handleRemove}>Remove sensor</Button>
    </div>
  );
}
