import { InputLabel, Button } from "@mui/material";
import { useState, useEffect } from "react";
import * as sf from "../models/sensorsFailsMap";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";


function PriorityOrder({ model, handleChange }) {
  const [order, setOrder] = useState(
    Array.from({ length: model.inputs }, (_, i) => i + 1)
  );

  // Reset order whenever model.inputs changes
  useEffect(() => {
    model.priority_order=[]
    for (let i=0; i<model.inputs; i++ ){
      model.priority_order.push(1+i)
    }
    setOrder(Array.from({ length: model.inputs }, (_, i) => i + 1));
  }, [model.inputs]);

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const newOrder = Array.from(order);
    const [moved] = newOrder.splice(result.source.index, 1);
    newOrder.splice(result.destination.index, 0, moved);
    setOrder(newOrder);
    handleChange("priority_order", newOrder);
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
                width: "200px"
              }}
            >
              {order.map((num, index) => (
                <Draggable key={num} draggableId={String(num)} index={index}>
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
                        ...provided.draggableProps.style
                      }}
                    >
                      {num}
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

export default function SelectorForm({model, setModels, setNodes }){
    const currentSensors = model.sensors.map((sensor) => sensor.type);
    console.log(model)
    const [sensorSelection, setSensorSelection] = useState("Counter");

    const handleChange = (field, value) => {
        // Create updated model
    
        let updatedModel;
        if (field == 'inputs' && value == 1){
          updatedModel = { ...model, [field]: value, priority_order: [1] };
        } else {
          updatedModel = { ...model, [field]: value };
        }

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
            strategy: updatedModel.strategy,
            inputs: updatedModel.inputs,
            outputs: updatedModel.outputs,
            name: updatedModel.name,
            sensors: updatedModel.sensors, 
            fails: updatedModel.fails,     
          },
          // force React Flow to detect a change
          // by providing a new object reference
        };
      })
    );

    };

    return(
        <div style={{ padding: 8, border: "1px solid #ddd" }}>
        <h3>Selector Settings</h3>
        <InputLabel>Name</InputLabel>
        <input
            type="text"
            value={model.name}
            onChange={(e) => handleChange("name", e.target.value)
            }
        />

        <InputLabel>Strategy</InputLabel>
        <select
            value={model.strategy}
            onChange={(e) => handleChange("strategy", e.target.value)}
        >
            <option value="Priority">Priority</option>
            <option value="Order">Order</option>
        </select>

        {(model.strategy==="Priority" && model.inputs>1) && (
          <PriorityOrder model={model} handleChange={handleChange} />

        )}

        <InputLabel>Inputs</InputLabel>
        <input
            type="number"
            min="1"
            value={model.inputs}
            onChange={(e) => handleChange("inputs", e.target.value === "" ? 0 : parseInt(e.target.value))}
        />

        <InputLabel>Outputs</InputLabel>
        <input
            type="number"
            min="1"
            value={model.outputs}
            onChange={(e) => handleChange("outputs", e.target.value === "" ? 0 : parseInt(e.target.value))}
        />

        <InputLabel>Sensors</InputLabel>
        <select
          value={sensorSelection}
          onChange={(e) => setSensorSelection(e.target.value)}
        >
          {[
            { value: "Counter", label: "Counter" },
            { value: "Flow", label: "Flow measure" },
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
            if (!sensorSelection) return; // safety check
  
            const newSensor = new sf[sensorSelection](model.id, model); 
            const newSensorsArray = [...model.sensors, newSensor]; 
            handleChange("sensors", newSensorsArray); 
  
            const remainingSensors = ["Counter", "Flow", "OnPercentage", "FunctioningPercentage"]
              .filter((s) => !newSensorsArray.map((s) => s.type).includes(s));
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