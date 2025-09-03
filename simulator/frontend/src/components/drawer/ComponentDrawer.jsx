import { Drawer, List, ListItem, FormControl, InputLabel, Select, MenuItem, Button } from "@mui/material";
import { nodeStyle } from "../flow/nodeStyle";
import { Generator, Queue } from "../models/componentsMap";

export default function ComponentDrawer({
  open, onClose, componentSelection, setComponentSelection,
  nodeCount, setNodeCount, setModels, setNodes, setSelectedNodeId
}) {
  const handleAdd = () => {
    if (!componentSelection) return;

    const id = `n${nodeCount}`;

    // Create the right model instance based on selection
    let instance;
    switch (componentSelection) {
      case "Generador":
        instance = new Generator(id);
        break;
      case "Fila":
        instance = new Queue(id);
        break;
      default:
        instance = { id, type: componentSelection };
    }

    // Add to models state
    setModels((m) => ({ ...m, [id]: instance }));

    // Add to nodes state
    setNodes((nds) => [
      ...nds,
      {
        id,
        position: { x: Math.random() * 400, y: Math.random() * 300 },
        data: { label: componentSelection },
        style: nodeStyle(componentSelection),
      },
    ]);

    // Increment counter & mark as selected
    setNodeCount(nodeCount + 1);
    setSelectedNodeId(id);
  };

  return (
    <Drawer open={open} onClose={onClose}
      sx={{ "& .MuiDrawer-paper": { minWidth: "25%" } }}>
      <List>
        <ListItem>
          <FormControl fullWidth>
            <InputLabel>Tipo de Componente</InputLabel>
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
          <Button variant="contained" onClick={handleAdd}>Add</Button>
        </ListItem>
      </List>
    </Drawer>
  );
}
