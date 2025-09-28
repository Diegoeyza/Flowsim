import { ReactFlow, Background, Panel, applyNodeChanges, applyEdgeChanges, addEdge } from "@xyflow/react";
import { useCallback, useRef } from "react";
import GeneratorNode from "../nodes/GeneratorNode";
import QueueNode from "../nodes/QueueNode";
import SelectorNode from "../nodes/SelectorNode";
import TransporterNode from "../nodes/TransporterNode";
import ConsumerTransformerNode from "../nodes/ConsumerTransformerNode";
import OutputNode from "../nodes/OutputNode";
import dagre from "dagre";
import * as htmlToImage from "html-to-image";



function autoLayoutNodes(nodes, edges) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const nodeWidth = 180;
  const nodeHeight = 100;

  dagreGraph.setGraph({ rankdir: "LR" }); // LR = left to right layout

  nodes.forEach((node) => {
    if (node.type==="Consumer/Transformer"){
      dagreGraph.setNode(node.id, { width: 400, height: nodeHeight });
    }
    else{
      dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
    }
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const updatedNodes = nodes.map((node) => {
    const nodeWithPos = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPos.x - nodeWidth / 2,
        y: nodeWithPos.y - nodeHeight / 2,
      },
      // optionally set positionAbsolute if using react-flow v11+
      positionAbsolute: { x: nodeWithPos.x - nodeWidth / 2, y: nodeWithPos.y - nodeHeight / 2 },
    };
  });

  return updatedNodes;
}


export default function FlowCanvas({ nodes, setNodes, edges, setEdges, onToggleDrawer, setSelectedNodeId, setSimDrawerOpen, addWarning }) {
  const flowRef = useRef(null);
  const nodeTypes = {
    Generator: GeneratorNode,
    Queue: QueueNode,
    Selector: SelectorNode,
    Transporter: TransporterNode,
    "Consumer/Transformer": ConsumerTransformerNode,
    Output: OutputNode,
  };

  const handleSaveAsImage = useCallback(() => {
    if (!flowRef.current) return;

    htmlToImage.toPng(flowRef.current, { backgroundColor: "#1e1e1e" })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = "flow-canvas.png";
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error("Error exporting flow:", err);
      });
  }, []);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => {
      // console.log(changes)
      return applyNodeChanges(changes, nds)}),
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback(
    (params) => {
      setNodes((nds) => {
        const sourceTaken = edges.some(
          (e) => e.source === params.source && e.sourceHandle === params.sourceHandle
        );

        const targetTaken = edges.some(
          (e) => e.target === params.target && e.targetHandle === params.targetHandle
        );

        if (sourceTaken || targetTaken) {
          return nds; // prevent duplicate handles
        }

        const sourceNode = nds.find((n) => n.id === params.source);
        const targetNode = nds.find((n) => n.id === params.target);

        if (!sourceNode || !targetNode) return nds;

        // Count incoming edges to the target
        const incomingEdges = edges.filter((e) => e.target === params.target);

        // determine sourceType
        let sourceType;
        if (sourceNode.type === "Consumer/Transformer") {
          // find which output this handle corresponds to based on the position
          const handleIndex = parseInt(params.sourceHandle.split("-").pop(), 10); 
          sourceType = sourceNode.data.output_elements?.[handleIndex]?.element;
        } else {
          sourceType = sourceNode.data.element_type;
        }


        const targetType = targetNode?.data?.element_type;

        // different types, block connection
        // console.log (`source: ${sourceType} target: ${targetType}`)
        if (
          sourceType &&
          targetType &&
          sourceType !== targetType
        ) {
          if (targetNode.type === "Queue" || targetNode.type === "Selector" || targetNode.type === "Transporter" || targetNode.type === "Output") {
            if (incomingEdges.length >= 1){
              addWarning(`${targetNode.type} node must have the same element for every connection`);
              return nds;
            }
            setEdges((eds) =>
              addEdge(
                {
                  ...params,
                  animated: true,
                  style: {
                    stroke: "#09ff11ff",
                    strokeWidth: 3,
                    strokeDasharray: "5 5",
                  },
                  markerEnd: {
                    type: "arrow",
                    width: 10,
                    height: 10,
                    color: "#09ff11ff",
                  },
                },
                eds
              )
            );
            return nds;
          }  

          else { //case of consumer transformer
            console.warn("Connection blocked: mismatched element_type");
            return nds;
          }
        }

        // no restrictions, just connect
        setEdges((eds) =>
          addEdge(
            {
              ...params,
              animated: true, 
              style: {
                stroke: '#09ff11ff',      
                strokeWidth: 3,         
                strokeDasharray: '5 5', 
              },
              markerEnd: {
                type: 'arrow',   
                width: 10,
                height: 10,
                color: '#09ff11ff',
              },
            },
            eds
          )
        );
        return nds;
      });
    },
    [edges, setEdges]
  );

  const onNodeClick = useCallback(
    (event, node) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  return (
    <div style={{ width: "100%", height: "100%" }} ref={flowRef}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}  
        fitView
      >
        <Background />

        {/* Top-left panel for buttons */}
        <Panel position="top-left">
          <button onClick={onToggleDrawer}>Add Component</button>
          <button
            style={{ marginLeft: "8px" }}
            onClick={() => {
              const newNodes = autoLayoutNodes(nodes, edges);
              setNodes(newNodes);
            }}
          >
            Auto Layout
          </button>

          <button
            style={{ marginLeft: "8px" }}
            onClick={() => setSimDrawerOpen(true)}
          >
            Simulation
          </button>

          <button
            style={{ marginLeft: "8px" }}
            onClick={handleSaveAsImage}
          >
            Save as Image
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
