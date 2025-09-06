import { ReactFlow, Background, Panel, applyNodeChanges, applyEdgeChanges, addEdge } from "@xyflow/react";
import { useCallback } from "react";
import GeneratorNode from "../nodes/GeneratorNode";
import QueueNode from "../nodes/QueueNode";
import SelectorNode from "../nodes/SelectorNode";
import TransporterNode from "../nodes/TransporterNode";
import ConsumerTransformerNode from "../nodes/ConsumerTransformerNode";
import OutputNode from "../nodes/OutputNode";



export default function FlowCanvas({ nodes, setNodes, edges, setEdges, onToggleDrawer, setSelectedNodeId }) {
  const nodeTypes = {
    Generator: GeneratorNode,
    Queue: QueueNode,
    Selector: SelectorNode,
    Transporter: TransporterNode,
    "Consumer/Transformer": ConsumerTransformerNode,
    Output: OutputNode,
  };

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback(
    (params) => {
      
      const sourceTaken = edges.some(
        (e) => e.source === params.source && e.sourceHandle === params.sourceHandle
      );

      const targetTaken = edges.some(
        (e) => e.target === params.target && e.targetHandle === params.targetHandle
      );

      if (sourceTaken || targetTaken) {
        //console.log("Handle already in use");
        return;
      }

      setEdges((eds) => addEdge(params, eds));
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
    <div style={{ width: "100%", height: "100%" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}  // <--- Add this
        fitView
      >
        <Background />
        <Panel position="top-left">
          <button onClick={onToggleDrawer}>Add Component</button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
