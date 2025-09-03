import { useEffect, useState, useCallback} from 'react';
import {Drawer, List, ListItem, ListItemText, Button, Select, MenuItem, FormControl, InputLabel } from "@mui/material";
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge, Panel, Background } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import axios from "axios";

const initialNodes = [
  { id: 'n1', position: { x: 0, y: 0 }, data: { label: 'Node 1' } },
  { id: 'n2', position: { x: 0, y: 100 }, data: { label: 'Node 2' } },
];
const initialEdges = [{ id: 'n1-n2', source: 'n1', target: 'n2', markerEnd: { type: 'arrowclosed' }}];


function App() {

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [componentSelection, setComponentSelection] = useState('')
  
  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const [msg, setMsg] = useState("");

  useEffect(() => {
    axios.get("http://localhost:4000/api/hello")
      .then(res => setMsg(res.data.message))
      .catch(err => console.error(err));
  }, []);

  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
 
  const onNodesChange = useCallback(
    (changes) => setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    [],
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    [],
  );
  const onConnect = useCallback(
    (params) => setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
    [],
  );



  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <h1>ITS Simulator</h1>
      <p>Backend says: {msg}</p>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      >
        <Background/>
        <Panel position="top-left">
          <Button onClick={toggleDrawer}>Agregar Componente</Button>
        </Panel>
      </ReactFlow>
      <Drawer
        variant="temporary"
        open={drawerOpen}
        onClose={toggleDrawer}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          "& .MuiDrawer-paper": {
            minWidth: 300, // set your min width here
          },
        }}
      >
        <List>
          <ListItem>
            <ListItemText primary="Elegir Componente" />
          </ListItem>
          <ListItem>
            <FormControl fullWidth>
              <InputLabel id="demo-select-label">Tipo de Componente</InputLabel>
              <Select
                value={componentSelection}
                onChange={(e) => setComponentSelection(e.target.value)}
              >
                <MenuItem value="Generador">Generador</MenuItem>
                <MenuItem value="Fila">Fila</MenuItem>
                <MenuItem value="Seleccionador">Seleccionador</MenuItem>
                <MenuItem value="Transportador">Transportador</MenuItem>
                <MenuItem value="Consumidor/Transformador">Consumidor/Transformador</MenuItem>
                <MenuItem value="Salida">Salida</MenuItem>

              </Select>
            </FormControl>
          </ListItem>
          <ListItem>
            {(() => {
              switch (componentSelection) {
                case "Generador":
                  return <ListItemText primary="Entonces renderear form de generador" />;
                case "Fila":
                  return <ListItemText primary="Entonces renderear form de fila" />;
                default:
                  return <ListItemText primary="etc" />;
              }
            })()}
          </ListItem>
        </List>
      </Drawer>
    </div>
  );
}

export default App;

