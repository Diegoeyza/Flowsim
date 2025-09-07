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
    (changes) => setNodes((nds) => {
      console.log(changes)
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
          //console.log("Handle already in use");
          return nds;
        }
        console.log(params)
        const sourceNode = nds.find((n) => n.id === params.source);
        const targetNode = nds.find((n) => n.id === params.target);

        if (!sourceNode) return nds;
        
        const sourceType = sourceNode.data?.name == "ConsumerTransformer" ? sourceNode.data.element_output_type : sourceNode.data.element_type;
        const targetType = targetNode?.data?.element_type;

        // source has type, target doesnt, propagate
        if ((sourceType && targetType === null) || (sourceType != targetType && targetNode.data.name == "ConsumerTransformer")) {
          const updatedNodes = [...nds];

          const updateChain = (nodeId, type) => {
            for (const edge of edges) {
              if (edge.source === nodeId) {
                const nextNode = updatedNodes.find((n) => n.id === edge.target);
                if (!nextNode) continue;

                if (nextNode.data?.name == "ConsumerTransformer") {
                  continue;
                }

                if (nextNode.data?.element_type === null) {
                  nextNode.data = { ...nextNode.data, element_type: type };
                  updateChain(nextNode.id, type);
                }
              }
            }
          };

          const tIndex = updatedNodes.findIndex((n) => n.id === targetNode.id);
          updatedNodes[tIndex] = {
            ...targetNode,
            data: { ...targetNode.data, element_type: sourceType },
          };

          updateChain(targetNode.id, sourceType);

          setEdges((eds) => addEdge(params, eds));
          console.log("case 1")
          return updatedNodes;
        }

        // different types, block connection
        if (sourceType && targetType && sourceType !== targetType) {
          console.warn("Connection blocked: mismatched element_type");
          return nds;
        }

        // no restrictions, just connect
        setEdges((eds) => addEdge(params, eds));
        return nds;
      })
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
