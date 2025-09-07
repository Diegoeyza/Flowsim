import { Handle, Position } from "@xyflow/react";
import {useUpdateNodeInternals } from '@xyflow/react';
import { useEffect } from 'react';

export default function QueueNode({id, data, style }) {
  // data should have element and ammountDisplay
  const inputs = data.inputs;
  const outputs = data.outputs;

  const updateNodeInternals = useUpdateNodeInternals();

  useEffect(() => {
    updateNodeInternals(id);
  }, [data.inputs, data.outputs, id, updateNodeInternals]);

  return (
    <div style={style}>
      <strong>Element: {data.element_type}</strong><br/>
      <strong>{data.name}</strong>
      <div style={{ fontSize: "0.6rem", color: "#333"}}>
        {data.strategy}
      </div>
      
      <div style={{ fontSize: "0.8rem", color: "#333"}}>
        {data.limited == false ? "∞" : data.capacity}
      </div>

      {/* output only */}
      {Array.from({ length: inputs }, (_, i) => (
        <Handle
          key={`in-${i}`}
          type="target"
          position={Position.Left}
          id={`in-${i}`}
          //style={{ background: "#555" }}
          style={{ top: `${(i + 1) / (inputs + 1) * 100}%` }}
          />
      ))
      }
      {Array.from({ length: outputs }, (_, i) => (
        <Handle
          key={`out-${i}`}
          type="source"
          position={Position.Right}
          id={`out-${i}`}
          //style={{ background: "#555" }}
          style={{ top: `${(i + 1) / (outputs + 1) * 100}%` }}
          />
      ))}
    </div>
  );
}
