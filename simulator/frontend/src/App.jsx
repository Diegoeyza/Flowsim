import { useCallback, useEffect, useState } from 'react';
import { ReactFlow, addEdge, Background, Controls, MiniMap } from '@xyflow/react';
import axios from "axios";

const initialNodes = [
  { id: '1', position: { x: 250, y: 5 }, data: { label: 'Hello' }, type: 'input' },
  { id: '2', position: { x: 100, y: 100 }, data: { label: 'World' } },
];

const initialEdges = [];

function App() {
  const [msg, setMsg] = useState("");

  useEffect(() => {
    axios.get("http://localhost:4000/api/hello")
      .then(res => setMsg(res.data.message))
      .catch(err => console.error(err));
  }, []);


  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <h1>ITS Simulator</h1>
      <p>Backend says: {msg}</p>
      <ReactFlow nodes={initialNodes} edges={initialEdges}>
        <Background />
        <MiniMap />
        <Controls />
      </ReactFlow>
    </div>
  );
}

export default App;


