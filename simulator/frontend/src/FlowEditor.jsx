import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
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

import "./CSSstyles/FlowEditor.css";

function renderNodeForm(model, setModels, setNodes) {
  switch (model.type) {
    case "Generator": return <GeneratorForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Queue": return <QueueForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Selector": return <SelectorForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Transporter": return <TransporterForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "ConsumerTransformer": return <ConsumerTransformerForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Output": return <OutputForm model={model} setModels={setModels} setNodes={setNodes} />;
    default: return null;
  }
}

function renderSensorForm(sensor, model, setModels, setNodes, key) {
  switch (sensor.type) {
    case "Counter": return <div key={key}><CounterForm sensor={sensor} model={model} setModels={setModels} setNodes={setNodes}/></div>;
    case "Flow": return <div key={key}><FlowForm sensor={sensor} model={model} setModels={setModels} setNodes={setNodes} /></div>;
    case "MinMax": return <div key={key}><MinMaxForm sensor={sensor} model={model} setModels={setModels} setNodes={setNodes}/></div>;
    case "OnPercentage": return <div key={key}><OnPercentageForm sensor={sensor} model={model} setModels={setModels} setNodes={setNodes}/></div>;
    case "FunctioningPercentage": return <div key={key}><FunctioningPercentageForm sensor={sensor} model={model} setModels={setModels} setNodes={setNodes}/></div>;
    default: return null;
  }
}

function checkConditions(nodes, edges, setNodes, setEdges) {
  const newestEdge = edges[edges.length - 1];
  // for (let i = 0; i < edges.length; i++) {
  for (let i = 0; i < 1; i++) {

    setNodes((prevNodes) =>
      prevNodes.map((n) => {
        if (["Queue", "Selector", "Transporter", "Output"].includes(n.type)) {
          const incomingEdges = edges.filter((e) => e.target === n.id);

          if (incomingEdges.length > 0) {
            const elements = incomingEdges
              .map((e) => prevNodes.find((node) => node.id === e.source)?.data?.element)
              .filter(Boolean);

            const allSame = elements.every((el) => el === elements[0]);

            if (allSame && elements.length > 0) {
              return {
                ...n,
                data: {
                  ...n.data,
                  element: elements[0],
                  element_type: elements[0],
                },
              };
            } else {
              console.warn(`${n.type} ${n.id} has inconsistent incoming elements:`, elements);

              // Remove newest edge that caused the problem
              setEdges((eds) =>
                eds.filter((e) => !(e.source === newestEdge.source && e.target === newestEdge.target))
              );

              return {
                ...n,
                data: {
                  ...n.data,
                  element: null,
                  error: "Mismatched elements",
                },
              };
            }
          }
        }

        return n;
      })
    );
  }
}



function renderFailForm(fail, model, setModels, setNodes, key) {
  return <div key={key}><FailForm fail={fail} model={model} setModels={setModels} setNodes={setNodes}/></div>;
}

export default function FlowEditor() {
  const location = useLocation();
  const projectName = location.state?.name || "Untitled Project";

  const [msg, setMsg] = useState("");
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [nodeCount, setNodeCount] = useState(2);
  const [componentSelection, setComponentSelection] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [models, setModels] = useState({});
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(true);



  useEffect(() => {
    // console.log(nodes)
    checkConditions(nodes,edges, setNodes, setEdges)
  }, [edges]);

  useEffect(() => {
    axios.get("http://localhost:4000/api/hello")
      .then((res) => setMsg(res.data.message))
      .catch(console.error);
  }, []);

  const selectedForm = selectedNodeId && models[selectedNodeId]
    ? renderNodeForm(models[selectedNodeId], setModels, setNodes)
    : null;

  const selectedNodeSensors = models[selectedNodeId]
    ? { model: models[selectedNodeId], sensors: models[selectedNodeId].sensors }
    : null;

  const selectedNodeFails = models[selectedNodeId]
    ? { model: models[selectedNodeId], fails: models[selectedNodeId].fails }
    : null;

  return (
    <div className="editor-container">
      {/* Left side: Canvas */}
      <div className="canvas-container">
        <h1>{projectName}</h1>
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

      {/* Right side: Collapsible menu */}
      <div className={`menu-container ${menuOpen ? "open" : "closed"}`}>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "Collapse »»" : "«"}
        </button>
        <div className="menu-content">
          {menuOpen && (
            <>
              {selectedForm || <p>Select a node to edit its properties</p>}
              {selectedNodeSensors &&
                selectedNodeSensors.sensors.map(sensor =>
                  renderSensorForm(sensor, selectedNodeSensors.model, setModels, setNodes, sensor.id)
                )}
              {selectedNodeFails &&
                selectedNodeFails.fails.map(fail =>
                  renderFailForm(fail, selectedNodeFails.model, setModels, setNodes, fail.id)
                )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
