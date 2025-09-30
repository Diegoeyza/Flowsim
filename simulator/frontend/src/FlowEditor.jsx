import { useState, useEffect, useRef } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import FlowCanvas from "./components/flow/FlowCanvas";
import ComponentDrawer from "./components/drawer/ComponentDrawer";
import SimulationDrawer from "./components/drawer/SimulationDrawer";
import SimulationForm from "./components/forms/SimulationForm";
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
import StepSimulationDialog from "./components/flow/StepSimulationDialog";
import { useSimulation } from "./context/SimulationContext";
import "./CSSstyles/FlowEditor.css";
import { API_URL } from "./config";
import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import { Atom } from "react-loading-indicators";
import checkConditions from "./components/flow/checkConditions";



function renderNodeForm(model, setModels, setNodes, nodes, elements) {
  switch (model.type) {
    case "Generator": return <GeneratorForm model={model} setModels={setModels} setNodes={setNodes} elements={elements} />;
    case "Queue": return <QueueForm model={model} setModels={setModels} setNodes={setNodes} nodes={nodes} elements={elements} />;
    case "Selector": return <SelectorForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "Transporter": return <TransporterForm model={model} setModels={setModels} setNodes={setNodes} />;
    case "ConsumerTransformer": return <ConsumerTransformerForm model={model} setModels={setModels} setNodes={setNodes} elements={elements}/>;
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


function renderFailForm(fail, model, setModels, setNodes, key) {
  return <div key={key}><FailForm fail={fail} model={model} setModels={setModels} setNodes={setNodes}/></div>;
}





export default function FlowEditor( {user} ) {
  const { projectId, processId } = useParams();
  const location = useLocation();
  const projectName = location.state?.name || "Untitled Project";
  const navigate=useNavigate()

  const [processName, setprocessName] = useState("Untiteled Process");
  const [simDrawerOpen, setSimDrawerOpen] = useState(false);
  const [simFormOpen, setSimFormOpen] = useState(false);
  const [simStepOpen, setSimStepOpen] = useState(false);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [simConfig, setSimConfig] = useState({});
  const [nodeCount, setNodeCount] = useState(2);
  const [componentSelection, setComponentSelection] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [models, setModels] = useState({});
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [elements, setElements] = useState([]);
  const [menuOpen, setMenuOpen] = useState(true);
  const [warnings, setWarnings] = useState([]);
  const [openWarnings, setOpenWarnings] = useState(false);
  const [loadingSimulation, setLoadingSimulation] = useState(false);
  const { simulationData, setSimulationData } = useSimulation();

  const handleOpenSimForm = () => setSimFormOpen(true);
  const handleCloseSimForm = () => setSimFormOpen(false);
  const handleOpenSimStep = async () => {
    try {
      await handleStartSimulation("Step");
      setSimStepOpen(true);
    } catch (err) {
      alert("Invalid process, fix it before running the simulation.");
    }
  };

  const handleCloseSimStep = () => setSimStepOpen(false);

  const handleShareSimulation = async () => {
    console.log("Sharing simulation...");

    const simulationPayload = {
      config: { nodes, edges, models, simConfig },
      result: simulationData
    };

    try {
      // optional: check conditions before saving
      checkConditions(nodes, edges, setNodes, setEdges, addWarning);

      const res = await fetch(`${API_URL}/api/processes/${processId}/simulations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(simulationPayload),
      });

      if (!res.ok) {
        throw new Error(`Failed to share simulation: ${res.status}`);
      }

      const savedSimulation = await res.json();
      console.log("Simulation shared successfully:", savedSimulation);

      // You can generate a shareable URL using the returned id
      const shareableUrl = `${window.location.origin}/share/${savedSimulation.id}`;
      console.log("Shareable URL:", shareableUrl);

      return shareableUrl; // optional: return it for showing in UI
    } catch (err) {
      alert("It's not possible to share a simulation bigger than 50mb");
    }
  };

  
  const handleStartSimulation = async (mode) => {
    console.log("Simulation started");
    setSimulationData(null);
    setLoadingSimulation(true);

    try {
      checkConditions(nodes, edges, setNodes, setEdges);

      const res = await fetch(`${API_URL}/api/processes/${processId}/simulate`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: { nodes, edges, models, simConfig, mode } }),
      });

      if (!res.ok) alert("Invalid process, fix it before running the simulation.");

      const result = await res.json();
      setSimulationData(result.data);
      console.log("Simulation result:", result.data);

      return result.data; // let caller know it's done
    } catch (err) {
      console.error("Error:", err);
      throw err;
    } finally {
      setLoadingSimulation(false);
    }
  };




  // AUTO SAVE -----------------------------------------------------------------------------------------------
  const prevConfigRef = useRef(null);

  // auto save alternative, idk if we should use this cz the cost of the backend would be huge
  useEffect(() => {
    const interval = setInterval(async () => {
      const currentConfig = { nodes, edges, models, simConfig };
      const prevConfig = prevConfigRef.current;

      //  save if something changed
      if (JSON.stringify(currentConfig) !== JSON.stringify(prevConfig)) {
        try {
          checkConditions(nodes,edges, setNodes, setEdges, addWarning)
          await fetch(`${API_URL}/api/processes/${processId}/config`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ config: currentConfig }),
          });
          prevConfigRef.current = currentConfig;
        } catch (err) {
          console.error("Error auto-saving process:", err);
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [nodes, edges, models, processId]);

  //--------------------------------------------------------------------------------------------------------


  // uncomment this commented things+the button if you disable the auto save
  // useEffect(() => {
  //   checkConditions(nodes,edges, setNodes, setEdges)
  // }, [edges]);

  // async function handleSaveProcess() {
  //   try {
  //     const config = { nodes, edges, models };
  //     await fetch(`${API_URL}/api/processes/${processId}/config`, {
  //       method: "PUT",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ config }),
  //     });
  //     alert("Process saved successfully!");
  //   } catch (err) {
  //     console.error(err);
  //     alert("Error saving process");
  //   }
  // }


  //fetch elements
  useEffect(() => {
    const fetchElements = async () => {
      try {
        const response = await fetch(`${API_URL}/api/projects/${projectId}/elements`);
        if (!response.ok) throw new Error("Failed to fetch elements");
        const data = await response.json();
        setElements(data);
      } catch (err) {
        console.error(err);
        alert("Error fetching elements");
      }
    };
    fetchElements();
  }, [projectId]);

  useEffect(() => {
    const fetchProcessName = async () => {
      try {
        const response = await fetch(`${API_URL}/api/processes/${processId}`);
        if (!response.ok) throw new Error("Failed to fetch process name");
        const data = await response.json();
        setprocessName(data.name);
      } catch (err) {
        console.error(err);
        alert("Error fetching process name");
      }
    };
    fetchProcessName();
  }, []);



  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch(`${API_URL}/api/processes/${processId}/config`);
        if (!res.ok) return; // might be first time, nothing saved yet
        const config = await res.json();

        if (config) {
          setNodes(config.nodes || []);
          setEdges(config.edges || []);
          setModels(config.models || {});
          setSimConfig(config.simConfig || {});
        }
        try{
          const keys = Object.keys(config.models);
          const lastKey = keys[keys.length - 1];
          setNodeCount(2+parseInt(config.models[lastKey].id.replace("n","")))
        }
        catch{
          setNodeCount(2)
        }
      } catch (err) {
        console.error("Error loading process config:", err);
      }
    };
    fetchConfig();
  }, [processId]);

  const selectedForm = selectedNodeId && models[selectedNodeId]
    ? renderNodeForm(models[selectedNodeId], setModels, setNodes, nodes, elements)
    : null;

  const selectedNodeSensors = models[selectedNodeId]
    ? { model: models[selectedNodeId], sensors: models[selectedNodeId].sensors }
    : null;

  const selectedNodeFails = models[selectedNodeId]
    ? { model: models[selectedNodeId], fails: models[selectedNodeId].fails }
    : null;

  //Create warnings (uniques)
  const addWarning = (message) => {
    setWarnings((prev) => {
      if (prev.includes(message)) return prev; // no duplicates
      return [...prev, message];
    });
  };

  //Incompatibility warnings reset
  useEffect(() => {
    if (warnings.length > 0) {
      const timer = setTimeout(() => {
        setOpenWarnings(false);
        setTimeout(() => {
          setWarnings([]);
        }, 500);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [warnings]);

  useEffect(() => {
    if (warnings.length > 0) setOpenWarnings(true);
  }, [warnings]);
  
  

return (
  <div className="editor-container">
    {/* Header Bar */}
    <div className="editor-header">
      <IconButton
        onClick={() => navigate(`/processes/${projectId}`)}
        className="back-button"
      >
        <ArrowBackIosNewIcon fontSize="small" />
      </IconButton>

      <div className="header-info">
        <h2 className="process-name">Process: {processName}</h2>
      </div>
    </div>

    {/* Main Layout */}
    <div className="editor-main">
      <div className="canvas-container">

      <div
        style={{
          overflow: "hidden",
          maxHeight: openWarnings ? "500px" : "0px",
          opacity: openWarnings ? 1 : 0,
          transition: "max-height 0.5s ease, opacity 0.5s ease",
          background: "#442222",
          color: "orange",
          padding: openWarnings ? "8px" : "0px 8px", 
          borderRadius: "6px",
          marginTop: "10px",
          position: "relative"
        }}
      >
        <strong>Warnings:</strong>
        <ul style={{ margin: "4px 0", paddingLeft: "20px" }}>
          {warnings.map((w, idx) => (
            <li key={idx}>{w}</li>
          ))}
        </ul>

        <button
          onClick={() => {
            setOpenWarnings(false);
            setTimeout(() => setWarnings([]), 500);
          }}
          style={{
            position: "absolute",
            top: "6px",
            right: "6px",
            background: "transparent",
            border: "none",
            color: "orange",
            fontSize: "14px",
            cursor: "pointer"
          }}
        >
          ✖
        </button>
      </div>

        <FlowCanvas
          nodes={nodes}
          setNodes={setNodes}
          edges={edges}
          setEdges={setEdges}
          onToggleDrawer={() => setDrawerOpen(true)}
          setSimDrawerOpen={setSimDrawerOpen}
          setSelectedNodeId={setSelectedNodeId}
          addWarning={addWarning}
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
        <SimulationDrawer
          open={simDrawerOpen}
          onClose={() => setSimDrawerOpen(false)}
          elements={elements}
          onStartSimulation={handleStartSimulation}
          onConfigureSimulation={() => {
            handleOpenSimForm();
          }}
          onSimulationStep={()=> {
            handleOpenSimStep();
          }}
          simulationData={simulationData}
          onShareSimulation={handleShareSimulation}
          processId={processId}
          projectId={projectId}
        />
      </div>

      {/* Right side menu */}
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
                  renderSensorForm(
                    sensor,
                    selectedNodeSensors.model,
                    setModels,
                    setNodes,
                    sensor.id
                  )
                )}
              {selectedNodeFails &&
                selectedNodeFails.fails.map(fail =>
                  renderFailForm(
                    fail,
                    selectedNodeFails.model,
                    setModels,
                    setNodes,
                    fail.id
                  )
                )}
            </>
          )}
        </div>
      </div>
    </div>

    {/* Simulation Config Dialog */}
    <Dialog
      open={simFormOpen}
      onClose={handleCloseSimForm}
      maxWidth={false}
      fullWidth
      slotProps={{
        paper: {
          sx: {
            width: "60%",
            maxWidth: "700px",
            minWidth: "400px",
            backgroundColor: "#2c2c2c",
            color: "#f5f5f5",
            borderRadius: "16px",
            padding: "1.5rem",
          },
        },
      }}
    >
      <DialogTitle
        sx={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff" }}
      >
        Configure Simulation
        <IconButton
          aria-label="close"
          onClick={handleCloseSimForm}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <SimulationForm
          elements={elements}
          simConfig={simConfig}
          setSimConfig={setSimConfig}
        />
      </DialogContent>
    </Dialog>
    <StepSimulationDialog open={simStepOpen} onClose={handleCloseSimStep} processId={processId} />
    {loadingSimulation && (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 2000,
        }}
      >
        <Atom color="#32cd32" size="medium" text="" textColor="" />
      </div>
    )}
  </div>
);
}
