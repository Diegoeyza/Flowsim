import { useState, useEffect } from "react";
import axios from "axios";
import FlowCanvas from "./components/flow/FlowCanvas";
import ComponentDrawer from "./components/drawer/ComponentDrawer";
import GeneratorForm from "./components/forms/GeneratorForm";
import QueueForm from "./components/forms/QueueForm";
import SelectorForm from "./components/forms/SelectorForm";
import TransporterForm from "./components/forms/TransporterForm";
import ConsumerTransformerForm from "./components/forms/ConsumerTransformerForm";
import OutputForm from "./components/forms/OutputForm";

import CounterForm from "./components/forms/CounterForm";
import FlowForm from "./components/forms/FlowForm";
import MinMaxForm from "./components/forms/MinMaxForm";
import OnPercentageForm from "./components/forms/OnPercentageForm";
import FunctioningPercentageForm from "./components/forms/FunctioningPercentageForm";

import FailForm from "./components/forms/FailForm";

import { Generator, Queue } from "./components/models/componentsMap";


function renderNodeForm(model, setModels, setNodes) {
  switch (model.type) {
    case "Generator":
      return <GeneratorForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Queue":
      return <QueueForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Selector":
      return <SelectorForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Transporter":
      return <TransporterForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "ConsumerTransformer":
      return <ConsumerTransformerForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Output":
      return <OutputForm model={model} setModels={setModels} setNodes={setNodes} />;
    default:
      return null;
  }
}

function renderSensorForm(sensor, model, setModels){
  switch (sensor.type) {
    case "Counter":
      return <CounterForm sensor={sensor} model={model} setModels={setModels}/>;
    case "Flow":
      return <FlowForm sensor={sensor} model={model} setModels={setModels}/>;
    case "MinMax":
      return <MinMaxForm sensor={sensor} model={model} setModels={setModels}/>;
    case "OnPercentage":
      return <OnPercentageForm sensor={sensor} model={model} setModels={setModels}/>;
    case "FunctioningPercentage":
      return <FunctioningPercentageForm sensor={sensor} model={model} setModels={setModels}/>;
    default:
      return null;
  }
}

function renderFailForm(fail, model, setModels){
  return <FailForm fail={fail} model={model} setModels={setModels}/>;
}

export default function App() {
  const [msg, setMsg] = useState("");
  const [nodes, setNodes] = useState([
    { id: "n1", position: { x: 0, y: 0 }, data: { label: "Node 1" } }
  ]);
  const [edges, setEdges] = useState([]);
  const [nodeCount, setNodeCount] = useState(2);
  const [componentSelection, setComponentSelection] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [models, setModels] = useState({});
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  useEffect(() => {
    axios.get("http://localhost:4000/api/hello")
      .then((res) => setMsg(res.data.message))
      .catch(console.error);
  }, []);


  const selectedForm = selectedNodeId && models[selectedNodeId]
    ? renderNodeForm(models[selectedNodeId], setModels, setNodes)
    : null;

  const selectedNodeSensors = models[selectedNodeId] ? {model: models[selectedNodeId], sensors: models[selectedNodeId].sensors} : null;
  const selectedNodeFails = models[selectedNodeId] ? {model: models[selectedNodeId], fails: models[selectedNodeId].fails} : null;

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw" }}>
      {/* Left side: Canvas */}
      <div style={{ flex: 1, position: "relative" }}>
        <h1>ITS Simulator</h1>
        <p>Backend says: {msg}</p>
        <FlowCanvas
          nodes={nodes}
          setNodes={setNodes}
          edges={edges}
          setEdges={setEdges}
          onToggleDrawer={() => setDrawerOpen(true)}
          setSelectedNodeId={setSelectedNodeId}
        />
        <ComponentDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          componentSelection={componentSelection}
          setComponentSelection={setComponentSelection}
          nodeCount={nodeCount}
          setNodeCount={setNodeCount}
          setModels={setModels}
          setNodes={setNodes}
          setSelectedNodeId={setSelectedNodeId}
        />
      </div>

      {/* Right side of the flow canvas: Node form, need to add the additional forms */}
      <div style={{
        width: "300px",
        borderLeft: "1px solid #ccc",
        padding: "1rem",
        overflowY: "auto"
      }}>
        {selectedForm || <p>Select a node to edit its properties</p>}
        {selectedNodeSensors && selectedNodeSensors.sensors.map(sensor => renderSensorForm(sensor, selectedNodeSensors.model, setModels))}
        {selectedNodeFails && selectedNodeFails.fails.map(fail => renderFailForm(fail, selectedNodeFails.model, setModels))}
      </div>
    </div>
  );
}
