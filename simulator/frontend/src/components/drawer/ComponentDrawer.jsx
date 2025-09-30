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
    let nodeData;

    switch (componentSelection) {
      case "Generator":
        instance = new Generator(id);
        nodeData = { element: instance.element, amount: instance.amount, limited: instance.limited, on_demand: instance.on_demand, name: instance.name, element_type: instance.element, identifier: id };
        break;
      case "Queue":
        instance = new Queue(id);
        
        nodeData = { inputs: instance.inputs, outputs: instance.outputs, capacity: instance.capacity, strategy: instance.strategy, limited: instance.limited, name: instance.name, element_type: null, identifier: id };
        console.log(nodeData)
        break;
      case "Selector":
        instance = new Selector(id);
        nodeData = { inputs: instance.inputs, outputs: instance.outputs, strategy: instance.strategy, name: instance.name, element_type: null, identifier: id };
        break;
      case "Transporter":
        instance = new Transporter(id);
        nodeData = { mode: instance.mode, travel_time_distribution: instance.travel_time_distribution, name: instance.name, element_type: null, identifier: id };
        break;
      case "Consumer/Transformer":
        instance = new ConsumerTransformer(id);
        nodeData = { inputs: instance.inputs, outputs: instance.outputs, output_element: instance.output_element, time_distribution: instance.time_distribution, name: instance.name, element_type: null, element_output_type: null, identifier: id };
        break;
      case "Output":
        instance = new Output(id);
        nodeData = { inputs: instance.inputs, name: instance.name, element_type: null, identifier: id };
        break;
      default:
        instance = { id, type: componentSelection };
    }

    setModels((m) => ({ ...m, [id]: instance }));
    setNodes((nds) => [
      ...nds,
      { id, type: componentSelection, position: { x: 100, y: 100 }, data: nodeData, style: nodeStyle(componentSelection) }
    ]);
    setNodeCount(nodeCount + 1);
    setSelectedNodeId(id);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      sx={{
        "& .MuiDrawer-paper": {
          minWidth: "25%",
          backgroundColor: "#252525",
          color: "#f5f5f5",
          padding: "1rem",
        }
      }}
    >
      <List>
        <ListItem>
          <FormControl fullWidth sx={{ "& .MuiInputLabel-root": { color: "#aaa" }, "& .MuiSelect-select": { color: "#f5f5f5", backgroundColor: "#1e1e1e", borderRadius: 1 }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "#555" } }}>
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
        <ListItem sx={{ justifyContent: "center" }}>
          <Button
            variant="contained"
            onClick={handleAdd}
            sx={{
              backgroundColor: "#4caf50",
              "&:hover": { backgroundColor: "#45a049" },
              color: "#f5f5f5",
              fontWeight: "bold",
              width: "100%",
            }}
          >
            Add Component
          </Button>
        </ListItem>
      </List>
    </Drawer>
  );
}
