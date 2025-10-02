export default function checkConditions(
  nodes,
  edges,
  setNodes,
  setEdges,
  addWarning
) {
  if (edges.length === 0) return;
  let hasDuplicate = false;
  nodes.forEach((n) => {
    if (n.type === "Consumer/Transformer") {
      const expectedElements =
        n.data.input_elements?.map((input) => input?.element).filter(Boolean) ||
        [];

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
  const newestEdge = edges[edges.length - 1];

  // Keep track of seen source handles globally
  const seenSourceHandles = new Map();

  edges.forEach((e) => {
    const key = `${e.source}-${e.sourceHandle}`;

    if (seenSourceHandles.has(key)) {
      setEdges((eds) =>
        eds.filter(
          (edge) => !(edge.source === e.source && edge.target === e.target)
        )
      );
      addWarning(
        `Duplicate output removed from node ${e.source} handle ${e.sourceHandle}`
      );
    } else {
      seenSourceHandles.set(key, true);
    }
  });

  //Check node compatibility
  setNodes((prevNodes) =>
    prevNodes.map((n) => {
      let newData = { ...n.data };

      const incomingEdges = edges.filter((e) => e.target === n.id);

      const seenTargetHandles = new Set();

      // console.log(incomingEdges);
      incomingEdges.forEach((e) => {
        const targetKey = e.targetHandle;
        const sourceKey = e.sourceHandle;

        // Remove edge if target handle is duplicate
        if (targetKey) {
          // console.log(seenTargetHandles);
          if (seenTargetHandles.has(targetKey)) {
            setEdges((eds) =>
              eds.filter(
                (edge) =>
                  !(edge.source === e.source && edge.target === e.target)
              )
            );
            addWarning(
              `Duplicate input removed at ${n.type} ${n.id} handle ${targetKey}`
            );
            return;
          } else {
            seenTargetHandles.add(targetKey);
          }
        }
      });

      // Check Node type compatibility, for first category (this are the target nodes, not the source)
      if (["Queue", "Output"].includes(n.type)) {
        if (incomingEdges.length === 0) return n;

        const nodeTypes = incomingEdges.map(
          (e) => prevNodes.find((node) => node.id === e.source)?.type
        );

        if (
          nodeTypes.some((type) =>
            ["Generator", "Queue", "Selector"].includes(type)
          )
        ) {
          incomingEdges.forEach((e) => {
            const sourceNode = prevNodes.find((node) => node.id === e.source);
            if (!sourceNode) return;

            if (sourceNode.type === "Generator") {
              if (!sourceNode.data.on_demand) return;
              addWarning(
                `Incompatible node connection: ${sourceNode.type} On Demand → ${n.type}`
              );

              setEdges((eds) =>
                eds.filter(
                  (edge) =>
                    !(edge.source === e.source && edge.target === e.target)
                )
              );
            } else if (["Queue", "Selector"].includes(sourceNode.type)) {
              addWarning(
                `Incompatible node connection: ${sourceNode.type} → ${n.type}`
              );
              setEdges((eds) =>
                eds.filter(
                  (edge) =>
                    !(edge.source === e.source && edge.target === e.target)
                )
              );
            }
          });
        }
      }

      // Check Node type compatibility, for second category (this are the target nodes, not the source)
      if (
        ["Consumer/Transformer", "Selector", "Transporter"].includes(n.type)
      ) {
        if (incomingEdges.length === 0) return n;

        const nodeTypes = incomingEdges.map(
          (e) => prevNodes.find((node) => node.id === e.source)?.type
        );

        if (
          nodeTypes.some((type) =>
            ["Generator", "Transporter", "Consumer/Transformer"].includes(type)
          )
        ) {
          incomingEdges.forEach((e) => {
            const sourceNode = prevNodes.find((node) => node.id === e.source);
            if (!sourceNode) return;

            if (sourceNode.type === "Generator") {
              if (sourceNode.data.on_demand) return;
              addWarning(
                `Incompatible node connection: ${sourceNode.type} → ${n.type}`
              );

              setEdges((eds) =>
                eds.filter(
                  (edge) =>
                    !(edge.source === e.source && edge.target === e.target)
                )
              );
            } else if (
              ["Transporter", "Consumer/Transformer"].includes(sourceNode.type)
            ) {
              addWarning(
                `Incompatible node connection: ${sourceNode.type} → ${n.type}`
              );
              setEdges((eds) =>
                eds.filter(
                  (edge) =>
                    !(edge.source === e.source && edge.target === e.target)
                )
              );
            }
          });
        }
      }

      // Other nodes: just return
      return n;
    })
  );

  //Check element compatibility
  for (let i = 0; i < edges.length; i++) {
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
                const handleIndex = parseInt(
                  e.sourceHandle.split("-").pop(),
                  10
                );
                sourceElement =
                  sourceNode.data.output_elements?.[handleIndex]?.element;
              }

              const targetElement = newData.element;

              if (
                targetElement &&
                sourceElement &&
                targetElement !== sourceElement &&
                incomingEdges.length !== 1
              ) {
                addWarning(
                  `Mismatched element from Consumer/Transformer ${sourceNode.id} output to ${n.type} ${n.id}`
                );
                setEdges((eds) =>
                  eds.filter(
                    (edge) =>
                      !(edge.source === e.source && edge.target === e.target)
                  )
                );
                newData.element = null;
                newData.error = "Mismatched element from Consumer/Transformer";
              } else if (
                (!targetElement && sourceElement) ||
                (incomingEdges.length === 1 && sourceElement)
              ) {
                newData.element = sourceElement;
                newData.element_type = sourceElement;
                newData.error = null;
              }
            });
          } else {
            // All sources are normal nodes
            const elements = incomingEdges
              .map(
                (e) =>
                  prevNodes.find((node) => node.id === e.source)?.data?.element
              )
              .filter(Boolean);

            const allSame = elements.every((el) => el === elements[0]);

            if (allSame && elements.length > 0) {
              newData.element = elements[0];
              newData.element_type = elements[0];
              newData.error = null;
            } else if (!allSame && elements.length > 0) {
              console.warn(
                `${n.type} ${n.id} has inconsistent incoming elements:`,
                elements
              );
              addWarning(
                `${n.type} ${n.id} has inconsistent incoming elements:`,
                elements
              );
              setEdges((eds) =>
                eds.filter(
                  (e) =>
                    !(
                      e.source === newestEdge.source &&
                      e.target === newestEdge.target
                    )
                )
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
            const expectedElements =
              newData.input_elements
                ?.map((input) => input?.element)
                .filter(Boolean) || [];

            // Check for duplicates just once
            const seen = new Set();

            for (const el of expectedElements) {
              if (seen.has(el)) {
                hasDuplicate = true;
                setEdges((eds) =>
                  eds.filter(
                    (edge) =>
                      !(edge.source === e.source && edge.target === e.target)
                  )
                );
                break;
              }
              seen.add(el);
            }

            // Get expected input element for this CT input
            let expectedElement =
              newData.input_elements?.[handleIndex]?.element;

            // Determine the element from the source node
            let sourceElement = sourceNode.data.element;
            if (sourceNode.type === "Consumer/Transformer") {
              const sourceHandleIndex = parseInt(
                e.sourceHandle.split("-").pop(),
                10
              );
              sourceElement =
                sourceNode.data.output_elements?.[sourceHandleIndex]?.element;
            }

            // Conflict: both exist and mismatch
            if (
              expectedElement &&
              sourceElement &&
              expectedElement !== sourceElement
            ) {
              addWarning(
                `Mismatched element from ${sourceNode.type} ${sourceNode.id} to Consumer/Transformer ${n.id} input ${handleIndex}`
              );
              setEdges((eds) =>
                eds.filter(
                  (edge) =>
                    !(edge.source === e.source && edge.target === e.target)
                )
              );
              if (!newData.error)
                newData.error = "Mismatched element for input";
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
}
