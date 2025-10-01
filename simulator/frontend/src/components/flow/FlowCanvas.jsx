import {
  ReactFlow,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from "@xyflow/react";
import { useCallback, useRef, useState } from "react";
import GeneratorNode from "../nodes/GeneratorNode";
import QueueNode from "../nodes/QueueNode";
import SelectorNode from "../nodes/SelectorNode";
import TransporterNode from "../nodes/TransporterNode";
import ConsumerTransformerNode from "../nodes/ConsumerTransformerNode";
import OutputNode from "../nodes/OutputNode";
import dagre from "dagre";
import * as htmlToImage from "html-to-image";

// Common button style
const buttonStyle = {
  backgroundColor: "#1e1e1e",
  color: "#09ff11",
  border: "1px solid #09ff11",
  borderRadius: "8px",
  padding: "6px 14px",
  margin: "0 6px 6px 0",
  cursor: "pointer",
  fontWeight: "600",
  fontSize: "0.9rem",
  transition: "all 0.2s ease-in-out",
  boxShadow: "0 0 6px rgba(9, 255, 17, 0.25)",
};

const buttonHover = {
  backgroundColor: "#09ff11",
  color: "#1e1e1e",
  boxShadow: "0 0 12px rgba(9, 255, 17, 0.6)",
};

function StyledButton({
  children,
  onClick,
  onMouseEnter,
  onMouseLeave,
  hovered,
}) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ ...buttonStyle, ...(hovered ? buttonHover : {}) }}
    >
      {children}
    </button>
  );
}

function autoLayoutNodes(nodes, edges) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const nodeWidth = 200;
  const nodeHeight = 130;

  dagreGraph.setGraph({ rankdir: "LR" });

  nodes.forEach((node) => {
    if (node.type === "Consumer/Transformer") {
      dagreGraph.setNode(node.id, { width: 700, height: nodeHeight });
    } else {
      dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
    }
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  return nodes.map((node) => {
    const n = dagreGraph.node(node.id);
    return {
      ...node,
      position: { x: n.x - nodeWidth / 2, y: n.y - nodeHeight / 2 },
      positionAbsolute: { x: n.x - nodeWidth / 2, y: n.y - nodeHeight / 2 },
    };
  });
}

const tableData = [
  { name: "Generator", values: ["✅", "❌", "❌", "❌", "✅"] },
  { name: "Generator Demand", values: ["❌", "✅", "✅", "✅", "❌"] },
  { name: "Queue", values: ["❌", "✅", "✅", "✅", "❌"] },
  { name: "Transporter", values: ["✅", "❌", "❌", "❌", "✅"] },
  { name: "Selector", values: ["❌", "✅", "✅", "✅", "❌"] },
  { name: "Consumer/Transformer", values: ["✅", "❌", "❌", "❌", "✅"] },
];

export default function FlowCanvas({
  nodes,
  setNodes,
  edges,
  setEdges,
  onToggleDrawer,
  setSelectedNodeId,
  setSimDrawerOpen,
  addWarning,
}) {
  const flowRef = useRef(null);
  const [showInfo, setShowInfo] = useState(false);
  const [hoveredButton, setHoveredButton] = useState(null);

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
    htmlToImage
      .toPng(flowRef.current, { backgroundColor: "#1e1e1e" })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = "flow-canvas.png";
        link.href = dataUrl;
        link.click();
      });
  }, []);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback(
    (params) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: {
              stroke: "#09ff11",
              strokeWidth: 3,
              strokeDasharray: "6 4",
              filter: "drop-shadow(0 0 4px #09ff11aa)",
            },
            markerEnd: {
              type: "arrow",
              width: 10,
              height: 10,
              color: "#09ff11",
            },
          },
          eds
        )
      ),
    [setEdges]
  );

  const onNodeClick = useCallback(
    (event, node) => setSelectedNodeId(node.id),
    [setSelectedNodeId]
  );

  return (
    <div
      style={{ width: "100%", height: "100%", position: "relative" }}
      ref={flowRef}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        fitView
      >
        <Background />
      </ReactFlow>

      {/* Top-left buttons */}
      <div style={{ position: "absolute", top: 10, left: 10, zIndex: 100 }}>
        <StyledButton onClick={onToggleDrawer}>Add Component</StyledButton>
        <StyledButton
          style={{ marginLeft: 8 }}
          onClick={() => setNodes(autoLayoutNodes(nodes, edges))}
        >
          Auto Layout
        </StyledButton>
        <StyledButton
          style={{ marginLeft: 8 }}
          onClick={() => setSimDrawerOpen(true)}
        >
          Simulation
        </StyledButton>

        <div
          style={{
            display: "inline-block",
            position: "relative",
            marginLeft: 8,
          }}
        >
          <StyledButton
            onClick={handleSaveAsImage}
            onMouseEnter={() => setHoveredButton("screenshot")}
            onMouseLeave={() => setHoveredButton(null)}
          >
            Save as Image
          </StyledButton>
          {hoveredButton === "screenshot" && (
            <div
              style={{
                position: "absolute",
                bottom: "125%",
                left: "50%",
                transform: "translateX(-50%)",
                padding: "4px 8px",
                borderRadius: 4,
                backgroundColor: "#262626",
                color: "#09ff11",
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
              }}
            >
              Take screenshot of the current canvas
            </div>
          )}
        </div>
      </div>

      {/* Top-right info button */}
      <div style={{ position: "absolute", top: 10, right: 10, zIndex: 100 }}>
        <div style={{ display: "inline-block", position: "relative" }}>
          <StyledButton
            onClick={() => setShowInfo(true)}
            onMouseEnter={() => setHoveredButton("info")}
            onMouseLeave={() => setHoveredButton(null)}
          >
            Info
          </StyledButton>
          {hoveredButton === "info" && (
            <div
              style={{
                position: "absolute",
                bottom: "125%",
                left: "50%",
                transform: "translateX(-50%)",
                padding: "4px 8px",
                borderRadius: 4,
                backgroundColor: "#262626",
                color: "#09ff11",
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
              }}
            >
              Information
            </div>
          )}
        </div>
      </div>

      {/* Info Modal */}
      {showInfo && (
        <div
          onClick={() => setShowInfo(false)}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#1c1c1c",
              padding: 24,
              borderRadius: 12,
              color: "#e0e0e0",
              maxWidth: "90%",
              maxHeight: "80%",
              overflowY: "auto",
              boxShadow: "0 0 12px #09ff11aa",
            }}
          >
            <h2
              style={{
                textAlign: "center",
                marginBottom: 16,
                color: "#09ff11",
              }}
            >
              Connection Rules
            </h2>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "center",
              }}
            >
              <thead>
                <tr>
                  <th style={thStyle}>Can connect to →</th>
                  <th style={thStyle}>Queue</th>
                  <th style={thStyle}>Transporter</th>
                  <th style={thStyle}>Selector</th>
                  <th style={thStyle}>C/T</th>
                  <th style={thStyle}>Output</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((row, i) => (
                  <tr
                    key={i}
                    style={{
                      backgroundColor: i % 2 === 0 ? "#262626" : "#1c1c1c",
                    }}
                  >
                    <td style={tdStyle}>
                      <strong>{row.name}</strong>
                    </td>
                    {row.values.map((val, j) => (
                      <td
                        key={j}
                        style={{
                          ...tdStyle,
                          color: val === "✅" ? "#00ff88" : "#ff4444",
                          fontWeight: "bold",
                        }}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              onClick={() => setShowInfo(false)}
              style={{
                marginTop: 16,
                padding: "6px 12px",
                backgroundColor: "#09ff11",
                border: "none",
                borderRadius: 6,
                color: "#000",
                cursor: "pointer",
                fontWeight: "bold",
                boxShadow: "0 0 8px #09ff11aa",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const thStyle = {
  borderBottom: "2px solid #09ff11",
  padding: 8,
  color: "#09ff11",
};
const tdStyle = { padding: 8, color: "#e0e0e0" };
