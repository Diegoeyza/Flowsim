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

        const sourceType =
          sourceNode.data?.name === "ConsumerTransformer"
            ? sourceNode.data.element_output_type
            : sourceNode.data.element_type;

        const targetType = targetNode?.data?.element_type;

        // // source has type, target doesn't, propagate
        // if (
        //   (sourceType && targetType === null) ||
        //   (sourceType !== targetType && targetNode.data.name === "ConsumerTransformer")
        // ) {
        //   const updatedNodes = [...nds];


        //   //REDUNDANT
        //   const updateChain = (nodeId, type) => {
        //     for (const edge of edges) {
        //       if (edge.source === nodeId) {
        //         const nextNode = updatedNodes.find((n) => n.id === edge.target);
        //         if (!nextNode) continue;

        //         if (nextNode.data?.name === "ConsumerTransformer") continue;

        //         if (nextNode.data?.element_type === null) {
        //           nextNode.data = { ...nextNode.data, element_type: type };
        //           updateChain(nextNode.id, type);
        //         }
        //       }
        //     }
        //   };

        //   const tIndex = updatedNodes.findIndex((n) => n.id === targetNode.id);

        //   //REDUNDANT
        //   updatedNodes[tIndex] = {
        //     ...targetNode,
        //     data: { ...targetNode.data, element_type: sourceType },
        //   };

        //   updateChain(targetNode.id, sourceType);

        //   setEdges((eds) => addEdge(params, eds));
        //   return updatedNodes;
        // }

        // different types, block connection
        if (
          sourceType &&
          targetType &&
          sourceType !== targetType
        ) {
          if (targetNode.type === "Queue" || targetNode.type === "Selector" || targetNode.type === "Transporter" || targetNode.type === "Output") {
            if (incomingEdges.length >= 1){
              console.warn(`Queue node ${targetNode.id} must have the same element for every connection.`);
              return nds;
            }
            setEdges((eds) => addEdge(params, eds));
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
    <div style={{ width: "100%", height: "100%" }}>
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
        <Panel position="top-left">
          <button onClick={onToggleDrawer}>Add Component</button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
