import { ReactFlow, Background, Panel, applyNodeChanges, applyEdgeChanges, addEdge } from "@xyflow/react";
import { useCallback } from "react";

export default function FlowCanvas({ nodes, setNodes, edges, setEdges, onToggleDrawer, setSelectedNodeId }) {
  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback(
    (event, node) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}   // <-- NEW
        fitView
      >
        <Background />
        <Panel position="top-left">
          <button onClick={onToggleDrawer}>Agregar Componente</button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
