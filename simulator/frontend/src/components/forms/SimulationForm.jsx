import { useState, useEffect } from "react";
import "./SimulationForm.css";

export default function SimulationForm({ elements = [], simConfig, setSimConfig }) {
  const [timeStepUnit, setTimeStepUnit] = useState(simConfig.timeStepUnit || "seconds");
  const [periodType, setPeriodType] = useState(simConfig.periodType || "time");
  const [simulationTime, setSimulationTime] = useState(simConfig.simulationTime || 1);
  const [condition, setCondition] = useState(simConfig.condition || { element: "", amount: "" });

  useEffect(() => {
    setSimConfig({timeStepUnit, periodType, simulationTime, condition})
  },
  [timeStepUnit, periodType, simulationTime, condition])



  return (
    <div className="sim-card">
      <h2 className="sim-title">Simulation</h2>

      <div className="sim-section">
        <label className="sim-label">Time Step</label>
        <select
          value={timeStepUnit}
          onChange={(e) => setTimeStepUnit(e.target.value)}
          className="sim-input"
        >
          <option value="milliseconds">Milliseconds</option>
          <option value="seconds">Seconds</option>
          <option value="hours">Hours</option>
          <option value="days">Days</option>
        </select>
      </div>

      <div className="sim-section">
        <label className="sim-label">Simulation Period</label>
        <select
          value={periodType}
          onChange={(e) => setPeriodType(e.target.value)}
          className="sim-input"
        >
          <option value="time">Time</option>
          <option value="condition">Condition</option>
        </select>

        {periodType === "time" && (
<div className="sim-subsection">
  <label className="sim-label">Simulation Time</label>
  <input
    type="text" 
    value={simulationTime}
    onChange={(e) => {
      const val = e.target.value;

      if (val === "") {
        setSimulationTime("");
        return;
      }

      const intVal = parseInt(val, 10);
      if (!isNaN(intVal) && intVal.toString() === val) {
        setSimulationTime(intVal);
      }
    }}
    onBlur={() => {
      if (simulationTime === "") setSimulationTime(1);
    }}
    className="sim-input"
    placeholder="Enter duration"
  />
</div>
        )}

        {periodType === "condition" && (
          <div className="sim-subsection">
            <label className="sim-label">Element</label>
            <select
              value={condition.element}
              onChange={(e) =>
                setCondition((prev) => ({ ...prev, element: e.target.value }))
              }
              className="sim-input"
            >
              <option value="">Select an element</option>
              {elements.map((el) => (
                <option key={el.id} value={el.name}>
                  {el.name}
                </option>
              ))}
            </select>

            <label className="sim-label">Amount</label>
            <input
              type="number"
              value={condition.amount}
              onChange={(e) =>
                setCondition((prev) => ({ ...prev, amount: e.target.value }))
              }
              className="sim-input"
              placeholder="Enter limit amount"
            />
          </div>
        )}
      </div>

      <pre className="sim-debug">
        {JSON.stringify({ timeStepUnit, periodType, simulationTime, condition }, null, 2)}
      </pre>
    </div>
  );
}
