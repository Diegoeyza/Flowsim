import { Drawer, List, ListItem, FormControl, InputLabel, Select, MenuItem, Button } from "@mui/material";
import { nodeStyle } from "../flow/nodeStyle";
import { Generator, Queue, Selector, Transporter, ConsumerTransformer, Output } from "../models/componentsMap";

export default function ComponentDrawer({
  open, onClose, componentSelection, setComponentSelection,
  nodeCount, setNodeCount, setModels, setNodes, setSelectedNodeId
}) {
  const handleAdd = () => {
    if (!componentSelection) return;

    const id = `n${nodeCount}`;

    let instance;
    switch (componentSelection) {
      case "Generator":
        instance = new Generator(id);
        break;
      case "Queue":
        instance = new Queue(id);
        break;
      case "Selector":
        instance = new Selector(id);
        break;
      case "Transporter":
        instance = new Transporter(id);
        break;
      case "Consumer/Transformer":
        instance = new ConsumerTransformer(id);
        break;
      case "Output":
        instance = new Output(id);
        break;
      default:
        instance = { id, type: componentSelection };
    }

    setModels((m) => ({ ...m, [id]: instance }));

    setNodes((nds) => [
      ...nds,
      {
        id,
        type: "Generator",              
        position: { x: 100, y: 100 },
        data: {
          element: instance.element,
          amount: instance.amount,
          limited: instance.limited
        },
        style: nodeStyle("Generator")
      }
    ]);

    setNodeCount(nodeCount + 1);
    setSelectedNodeId(id);
  };

  return (
    <Drawer open={open} onClose={onClose}
      sx={{ "& .MuiDrawer-paper": { minWidth: "25%" } }}>
      <List>
        <ListItem>
          <FormControl fullWidth>
            <InputLabel>Component Type</InputLabel>
            <Select
              value={componentSelection}
              onChange={(e) => setComponentSelection(e.target.value)}
            >
              <MenuItem value="Generator">Generator</MenuItem>
              <MenuItem value="Queue">Queue</MenuItem>
              <MenuItem value="Selector">Selector</MenuItem>
              <MenuItem value="Transporter">Transporter</MenuItem>
              <MenuItem value="Consumer/Transformer">Consumer/Transformer</MenuItem>
              <MenuItem value="Output">Output</MenuItem>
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
