import { InputLabel, Button, TextField } from "@mui/material";
import { useState, useEffect } from "react";
import * as sf from "../models/sensorsFailsMap";
import Autocomplete from "@mui/material/Autocomplete";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

/**
 * PriorityOrder: draggable list controlled by model.priority
 */
function PriorityOrder({ model, handleChange, options }) {
  const order =
    model.priority && model.priority.length > 0 ? model.priority : options;

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const newOrder = Array.from(order);
    const [moved] = newOrder.splice(result.source.index, 1);
    newOrder.splice(result.destination.index, 0, moved);

    // persist new priority order in model
    handleChange("priority", newOrder);
  };

  return (
    <div>
      <InputLabel>Priority Order</InputLabel>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="priorityOrder">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              style={{
                background: "#2c2c2c",
                padding: "10px",
                borderRadius: "8px",
                width: "200px",
              }}
            >
              {order.map((opt, index) => (
                <Draggable key={opt} draggableId={String(opt)} index={index}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      style={{
                        userSelect: "none",
                        padding: "8px",
                        marginBottom: "6px",
                        borderRadius: "6px",
                        background: "#444",
                        color: "white",
                        textAlign: "center",
                        ...provided.draggableProps.style,
                      }}
                    >
                      {opt}
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}

/**
 * QueueForm: main settings form
 */
export default function QueueForm({
  model,
  setModels,
  setNodes,
  nodes,
  elements,
}) {
  const [sensorSelection, setSensorSelection] = useState("Counter");
  const n = nodes?.find((n) => n.id === model.id) ?? null;
  const elementName = n?.data?.element ?? null;
  const [currentElement, setCurrentElement] = useState(null);

  // keep currentElement synced
  useEffect(() => {
    setCurrentElement(
      elementName ? elements.find((el) => el.name === elementName) : null
    );
  }, [elementName, elements]);

  const e = n ? elements.find((el) => el.name === n.data.element) : null;
  useEffect(() => {
    setCurrentElement(e);
  }, [e]);

  const currentSensors = model.sensors.map((sensor) => sensor.type);

const handleChange = (field, valueElem, type) => {
  let updatedModel;

  if (type) {
    // find the selected field in currentElement
    const found = currentElement?.data.find((d) => d.name === valueElem);

    // extract options if it's an array (text field)
    const typeOptions = Array.isArray(found?.value)
      ? found.value.map((v) => v.option)
      : [];

    // reset priority to default options if text type
    updatedModel = {
      ...model,
      [field]: valueElem,
      priority_elem_type: type,
      priority: type === "text" ? typeOptions : [], // reset priority here
    };
  } else {
    updatedModel = { ...model, [field]: valueElem };
  }

  // Update model
  setModels((m) => ({
    ...m,
    [model.id]: updatedModel,
  }));

  // Update node
  setNodes((nds) =>
    nds.map((n) => {
      if (n.id !== model.id) return n;
      return {
        ...n,
        data: {
          ...n.data,
          inputs: updatedModel.inputs,
          outputs: updatedModel.outputs,
          capacity:
            updatedModel.limited === false
              ? "∞"
              : updatedModel.capacity ?? 0,
          strategy: updatedModel.strategy,
          limited: updatedModel.limited,
          name: updatedModel.name,
          sensors: updatedModel.sensors,
          fails: updatedModel.fails,
        },
      };
    })
  );
};

  return (
    <div style={{ padding: 8, border: "1px solid #ddd" }}>
      <h3>Queue Settings</h3>
      <InputLabel>Name</InputLabel>
      <input
        type="text"
        value={model.name}
        onChange={(e) => handleChange("name", e.target.value)}
      />

      <InputLabel>Strategy</InputLabel>
      <select
        value={model.strategy}
        onChange={(e) => handleChange("strategy", e.target.value)}
      >
        <option value="FIFO">FIFO</option>
        <option value="LIFO">LIFO</option>
        <option value="Random">Random</option>
        <option value="Priority">Priority</option>
      </select>

      {model.strategy === "Priority" && (
        <>
          {!e ? (
            <div style={{ color: "orange", marginBottom: 8 }}>
              Please connect this component to an element.
            </div>
          ) : (
            <>
              <InputLabel>Priority for</InputLabel>
              <Autocomplete
                options={e.data.map((el) => el.name)}
                value={model.priority_field || ""}
                onChange={(event, newValue) =>
                  handleChange(
                    "priority_field",
                    newValue,
                    e.data.find((el) => el.name === newValue).type
                  )
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Attribute"
                    variant="outlined"
                  />
                )}
              />

              {(() => {
                const field = e.data.find(
                  (el) => el.name === model.priority_field
                );
                if (!field) return null;

                if (field.type === "text") {
                  return (
                    <PriorityOrder
                      model={model}
                      handleChange={handleChange}
                      options={field.value.map((v) => v.option)}
                    />
                  );
                }

                if (field.type === "bool") {
                  return (
                    <>
                      <InputLabel>Priority (True or False)</InputLabel>
                      <select
                        value={`${model.priority_bool}` || "true"}
                        onChange={(e) =>
                          handleChange(
                            "priority_bool",
                            e.target.value === "true",
                            field.type
                          )
                        }
                      >
                        <option value="true">True has higher priority</option>
                        <option value="false">False has higher priority</option>
                      </select>
                    </>
                  );
                }

                if (field.type === "number") {
                  return (
                    <>
                      <InputLabel>Priority (Number)</InputLabel>
                      <select
                        value={model.priority_number || "desc"}
                        onChange={(e) =>
                          handleChange(
                            "priority_number",
                            e.target.value,
                            field.type
                          )
                        }
                      >
                        <option value="desc">
                          Higher number higher priority
                        </option>
                        <option value="asc">
                          Lower number higher priority
                        </option>
                      </select>
                    </>
                  );
                }

                return null;
              })()}
            </>
          )}
        </>
      )}

      <InputLabel>Limited</InputLabel>
      <select
        value={model.limited ? "true" : "false"}
        onChange={(e) => handleChange("limited", e.target.value === "true")}
      >
        <option value="true">True</option>
        <option value="false">False</option>
      </select>

      {model.limited && (
        <>
          <InputLabel>Capacity</InputLabel>
          <input
            type="number"
            min="0"
            value={model.capacity === Infinity ? "" : model.capacity}
            onChange={(e) =>
              handleChange(
                "capacity",
                e.target.value === "" ? 0 : parseInt(e.target.value)
              )
            }
          />
        </>
      )}

      <InputLabel>Inputs</InputLabel>
      <input
        type="number"
        min="1"
        value={model.inputs}
        onChange={(e) =>
          handleChange(
            "inputs",
            e.target.value === "" ? 0 : parseInt(e.target.value)
          )
        }
      />

      <InputLabel>Outputs</InputLabel>
      <input
        type="number"
        min="1"
        value={model.outputs}
        onChange={(e) =>
          handleChange(
            "outputs",
            e.target.value === "" ? 0 : parseInt(e.target.value)
          )
        }
      />

      <InputLabel>Sensors</InputLabel>
      <select
        value={sensorSelection}
        onChange={(e) => setSensorSelection(e.target.value)}
      >
        {[
          { value: "Counter", label: "Counter" },
          { value: "Flow", label: "Flow measure" },
          { value: "MinMax", label: "Min/max" },
          { value: "OnPercentage", label: "On percentage" },
          { value: "FunctioningPercentage", label: "Functioning percentage" },
        ]
          .filter((opt) => !currentSensors.includes(opt.value))
          .map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
      </select>
      <Button
        onClick={() => {
          if (!sensorSelection) return;
          const newSensor = new sf[sensorSelection](model.id, model);
          const newSensorsArray = [...model.sensors, newSensor];
          handleChange("sensors", newSensorsArray);

          const remainingSensors = [
            "Counter",
            "Flow",
            "MinMax",
            "OnPercentage",
            "FunctioningPercentage",
          ].filter((s) => !newSensorsArray.map((s) => s.type).includes(s));
          setSensorSelection(remainingSensors[0] || "");
        }}
      >
        Add
      </Button>

      <InputLabel>Fails</InputLabel>
      <Button
        onClick={() => {
          const newFail = new sf["Fail"](model.id, model);
          const newFailsArray = [...model.fails, newFail];
          handleChange("fails", newFailsArray);
        }}
      >
        Add
      </Button>
    </div>
  );
}
