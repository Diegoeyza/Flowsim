import { useState, useEffect } from "react";
import "./SimulationForm.css";

export default function SimulationForm({ elements = [], nodes = [], simConfig, setSimConfig }) {
  const [timeStepUnit, setTimeStepUnit] = useState(simConfig.timeStepUnit || "seconds");
  const [periodType, setPeriodType] = useState(simConfig.periodType || "time");
  const [simulationTime, setSimulationTime] = useState(simConfig.simulationTime || 1);
  const [condition, setCondition] = useState(
    simConfig.condition || { type: "", element: "", amount: "", sensor: "", limit: "" }
  );

  useEffect(() => {
    setSimConfig({ timeStepUnit, periodType, simulationTime, condition });
  }, [timeStepUnit, periodType, simulationTime, condition]);

  // Extract counter sensors
  const counterSensors = nodes.flatMap((node) =>
    (node.data?.sensors || [])
      .filter((sensor) => sensor.type === "Counter")
      .map((sensor) => ({
        id: sensor.id,
        modelId: sensor.model?.id,
        label: `${sensor.id} connected to ${sensor.model?.name}`,
      }))
  );

  return (
    <div className="sim-card">
      <h2 className="sim-title">Simulation</h2>

      {/* Time Step */}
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

      {/* Simulation Period */}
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
            <h3 className="sim-label">Condition Type</h3>
            <div className="button-row" style={{ gap: "10px", marginBottom: "10px" }}>
              <button
                type="button"
                style={{ marginRight: "10px"}}
                className={condition.type === "element" ? "active" : ""}
                onClick={() =>
                  setCondition({ type: "element", element: "", amount: "", sensor: "", limit: "" })
                }
              >
                Elements
              </button>
              <button
                type="button"
                className={condition.type === "sensor" ? "active" : ""}
                onClick={() =>
                  setCondition({ type: "sensor", sensor: "", limit: "", element: "", amount: "" })
                }
              >
                Sensors
              </button>
            </div>

            {condition.type === "element" && (
              <>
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
                  min={1}
                  value={condition.amount}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val) && val > 0) {
                      setCondition((prev) => ({ ...prev, amount: val }));
                    } else if (e.target.value === "") {
                      setCondition((prev) => ({ ...prev, amount: "" }));
                    }
                  }}
                  className="sim-input"
                  placeholder="Enter limit amount"
                />
              </>
            )}

            {condition.type === "sensor" && (
              <>
                <label className="sim-label">Counter Sensor</label>
                <select
                  value={condition.sensor}
                  onChange={(e) =>
                    setCondition((prev) => ({ ...prev, sensor: e.target.value }))
                  }
                  className="sim-input"
                >
                  <option value="">Select a sensor</option>
                  {counterSensors.map((cs) => (
                    <option key={cs.id} value={cs.id}>
                      {cs.label}
                    </option>
                  ))}
                </select>

                <label className="sim-label">Counter Limit</label>
                <input
                  type="number"
                  min={1}
                  value={condition.limit}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val) && val > 0) {
                      setCondition((prev) => ({ ...prev, limit: val }));
                    } else if (e.target.value === "") {
                      setCondition((prev) => ({ ...prev, limit: "" }));
                    }
                  }}
                  className="sim-input"
                  placeholder="Enter counter limit > 0"
                />
              </>
            )}
          </div>
        )}
      </div>

      <pre className="sim-debug">
        {JSON.stringify(
          { timeStepUnit, periodType, simulationTime, condition },
          null,
          2
        )}
      </pre>
    </div>
  );
}
