import { Handle, Position } from "@xyflow/react";
import {useUpdateNodeInternals } from '@xyflow/react';
import { useEffect } from 'react';

export default function TransporterNode({id, data, style }) {
  // data should have element and ammountDisplay

  const updateNodeInternals = useUpdateNodeInternals();

  useEffect(() => {
    updateNodeInternals(id);
  }, [data.inputs, data.outputs, id, updateNodeInternals]);

  return (
    <div style={style}>
      <strong>Element: {data.element_type}</strong><br/>
      <strong>{data.name}</strong>
      <div style={{ fontSize: "0.8rem", color: "#333"}}>
        {data.mode}
      </div>
      <div style={{ fontSize: "0.6rem", color: "#333"}}>
        {data.travel_time_distribution}
      </div>

      {/* output only */}
      <Handle
        type="target"
        position={Position.Left}
        //style={{ background: "#555" }}
        />
      <Handle
        type="source"
        position={Position.Right}
        //style={{ background: "#555" }}
        />
    </div>
  );
}
