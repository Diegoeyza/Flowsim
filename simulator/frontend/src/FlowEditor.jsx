import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "react-router-dom";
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
import "./CSSstyles/FlowEditor.css";
import { API_URL } from "./config";
import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";



function renderNodeForm(model, setModels, setNodes, elements) {
  switch (model.type) {
    case "Generator": return <GeneratorForm model={model} setModels={setModels} setNodes={setNodes} elements={elements} />;
    case "Queue": return <QueueForm model={model} setModels={setModels} setNodes={setNodes} />;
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

function checkConditions(nodes, edges, setNodes, setEdges) {
  if (edges.length === 0) return;
  let hasDuplicate = false;
  nodes.forEach((n) => {
    if (n.type === "Consumer/Transformer") {
      const expectedElements =
        n.data.input_elements?.map((input) => input?.element).filter(Boolean) || [];

      const seen = new Set();
      for (const el of expectedElements) {
        if (seen.has(el)) {
          hasDuplicate = true;
          break;
        }
        seen.add(el);
      }
    }
  });

  for (let i = 0; i < edges.length; i++) {

    const newestEdge = edges[edges.length - 1];

    setNodes((prevNodes) =>
      prevNodes.map((n) => {
        let newData = { ...n.data };

        // Find all incoming edges for this node
        const incomingEdges = edges.filter((e) => e.target === n.id);

        // Case 1: Node is a normal component (Queue, Selector, Transporter, Output)
        
        if (["Queue", "Selector", "Transporter", "Output"].includes(n.type)) {
          if (incomingEdges.length === 0) return n;

          const nodeTypes = incomingEdges.map(
            (e) => prevNodes.find((node) => node.id === e.source)?.type
          );

          // Special handling if any source is a Consumer/Transformer
          if (nodeTypes.includes("Consumer/Transformer")) {
            incomingEdges.forEach((e) => {
              const sourceNode = prevNodes.find((node) => node.id === e.source);
              if (!sourceNode) return;

              let sourceElement = sourceNode.data.element;
              if (sourceNode.type === "Consumer/Transformer") {
                const handleIndex = parseInt(e.sourceHandle.split("-").pop(), 10);
                sourceElement = sourceNode.data.output_elements?.[handleIndex]?.element;
              }

              const targetElement = newData.element;

              console.log(`target ele ${targetElement}, source ele ${sourceElement}`)

              if (targetElement && sourceElement && targetElement !== sourceElement && incomingEdges.length !== 1) {
                console.warn(
                  `Mismatched element from Consumer/Transformer ${sourceNode.id} output to ${n.type} ${n.id}`
                );
                setEdges((eds) =>
                  eds.filter((edge) => !(edge.source === e.source && edge.target === e.target))
                );
                newData.element = null;
                newData.error = "Mismatched element from Consumer/Transformer";
              } else if ((!targetElement && sourceElement) || (incomingEdges.length === 1 && sourceElement)) {
                newData.element = sourceElement;
                newData.element_type = sourceElement;
                newData.error = null;
              }
              console.log("in else")
            });
          } else {
            // All sources are normal nodes
            const elements = incomingEdges
              .map((e) => prevNodes.find((node) => node.id === e.source)?.data?.element)
              .filter(Boolean);

            const allSame = elements.every((el) => el === elements[0]);

            if (allSame && elements.length > 0) {
              newData.element = elements[0];
              newData.element_type = elements[0];
              newData.error = null;
            } else if (!allSame && elements.length > 0) {
              console.warn(`${n.type} ${n.id} has inconsistent incoming elements:`, elements);
              setEdges((eds) =>
                eds.filter((e) => !(e.source === newestEdge.source && e.target === newestEdge.target))
              );
              newData.element = null;
              newData.error = "Mismatched elements";
            }
          }

          return { ...n, data: newData };
        }

        // Case 2: target Node is a Consumer/Transformer
        else if (n.type === "Consumer/Transformer") {
          incomingEdges.forEach((e) => {
            const sourceNode = prevNodes.find((node) => node.id === e.source);
            if (!sourceNode) return;

            const handleIndex = parseInt(e.targetHandle.split("-").pop(), 10);
            const expectedElements = newData.input_elements
              ?.map((input) => input?.element)
              .filter(Boolean) || [];

            // Check for duplicates just once
            const seen = new Set();

            for (const el of expectedElements) {
              if (seen.has(el)) {
                hasDuplicate = true;
                setEdges((eds) =>
                  eds.filter((edge) => !(edge.source === e.source && edge.target === e.target))
                );
                break;
              }
              seen.add(el);
            }



            // Get expected input element for this CT input
            let expectedElement = newData.input_elements?.[handleIndex]?.element;

            // Determine the element from the source node
            let sourceElement = sourceNode.data.element;
            if (sourceNode.type === "Consumer/Transformer") {
              const sourceHandleIndex = parseInt(e.sourceHandle.split("-").pop(), 10);
              sourceElement = sourceNode.data.output_elements?.[sourceHandleIndex]?.element;
            }

            // Conflict: both exist and mismatch
            if (expectedElement && sourceElement && expectedElement !== sourceElement) {
              console.warn(
                `Mismatched element from ${sourceNode.type} ${sourceNode.id} to Consumer/Transformer ${n.id} input ${handleIndex}`
              );
              setEdges((eds) =>
                eds.filter((edge) => !(edge.source === e.source && edge.target === e.target))
              );
              if (!newData.error) newData.error = "Mismatched element for input";
            }

            // Assign source element if input is empty
            else if (!expectedElement && sourceElement) {
              if (!newData.input_elements) newData.input_elements = [];
              newData.input_elements[handleIndex] = { element: sourceElement };
              newData.error = null;
            }
          });


          return { ...n, data: newData };
        }

        // Other nodes: just return
        return n;
      })
    );
  }
  if (hasDuplicate) {
    alert("⚠️ Warning: This Consumer/Transformer has duplicate input elements!");
  }
}




function renderFailForm(fail, model, setModels, setNodes, key) {
  return <div key={key}><FailForm fail={fail} model={model} setModels={setModels} setNodes={setNodes}/></div>;
}





export default function FlowEditor( {user} ) {
  const { projectId, processId } = useParams();
  const location = useLocation();
  const projectName = location.state?.name || "Untitled Project";

  const [processName, setprocessName] = useState("Untiteled Process");
  const [simDrawerOpen, setSimDrawerOpen] = useState(false);
  const [simFormOpen, setSimFormOpen] = useState(false);
  const [msg, setMsg] = useState("");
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

  const handleOpenSimForm = () => setSimFormOpen(true);
  const handleCloseSimForm = () => setSimFormOpen(false);
  
  const handleStartSimulation = () => {
    console.log("Simulation started");
    
    const sendSim = async () => {
      try {
        checkConditions(nodes, edges, setNodes, setEdges)
        await fetch(`${API_URL}/api/processes/${processId}/simulate`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ config: { nodes, edges, models, simConfig } }),
        });
      } catch (err) {
        console.error("Error:", err);
      }
    }
    sendSim();
  };

  const handleDownloadSimulation = () => {
    console.log("Download simulation data");
    // download logic to be implemented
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
          checkConditions(nodes,edges, setNodes, setEdges)
          await fetch(`${API_URL}/api/processes/${processId}/config`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ config: currentConfig }),
          });
          console.log("Auto-saved process");
          prevConfigRef.current = currentConfig;
        } catch (err) {
          console.error("Error auto-saving process:", err);
        }
      }
    }, 500);

    return () => clearInterval(interval); // cleanup on unmount of it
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
      console.log("processId:", processId);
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
          setNodeCount(2+(config.nodes.length))
        }
        catch{
          console.log("No nodes yet, going with default config")
          setNodeCount(2)
        }
      } catch (err) {
        console.error("Error loading process config:", err);
      }
    };
    fetchConfig();
  }, [processId]);

  const selectedForm = selectedNodeId && models[selectedNodeId]
    ? renderNodeForm(models[selectedNodeId], setModels, setNodes, elements)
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
        <h1>{processName}</h1>
        {/* <button onClick={handleSaveProcess}>Save Process</button> */}
        <FlowCanvas
          nodes={nodes}
          setNodes={setNodes}
          edges={edges}
          setEdges={setEdges}
          onToggleDrawer={() => setDrawerOpen(true)}
          setSimDrawerOpen={setSimDrawerOpen}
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
        <SimulationDrawer
          open={simDrawerOpen}
          onClose={() => setSimDrawerOpen(false)}
          elements={elements}
          onStartSimulation={handleStartSimulation}
          onDownloadSimulation={handleDownloadSimulation}
          onConfigureSimulation={() => {
            handleOpenSimForm();
            setSimDrawerOpen(false);
          }}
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
        <DialogTitle sx={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff",}}>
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
          <SimulationForm elements={elements} simConfig={simConfig} setSimConfig={setSimConfig} />
        </DialogContent>
      </Dialog>

    </div>
  );
}
