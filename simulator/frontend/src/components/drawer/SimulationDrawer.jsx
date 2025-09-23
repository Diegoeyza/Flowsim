import { Drawer, List, ListItem, Typography, Button } from "@mui/material";

export default function SimulationDrawer({
  open,
  onClose,
  elements = [],
  onStartSimulation,
  onDownloadSimulation,
  onConfigureSimulation,
}) {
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
        },
      }}
    >
      <List>
        <ListItem>
          <Typography variant="h6">Simulation</Typography>
        </ListItem>

        <ListItem sx={{ justifyContent: "center", flexDirection: "column", gap: "8px" }}>
          <Button
            variant="contained"
            onClick={onConfigureSimulation}
            sx={{ backgroundColor: "#2196f3", "&:hover": { backgroundColor: "#1976d2" }, width: "100%" }}
          >
            Configure Simulation
          </Button>

          <Button
            variant="contained"
            onClick={onStartSimulation}
            sx={{ backgroundColor: "#4caf50", "&:hover": { backgroundColor: "#45a049" }, width: "100%" }}
          >
            Start Simulation
          </Button>

          <Button
            variant="contained"
            onClick={onDownloadSimulation}
            sx={{ backgroundColor: "#ff9800", "&:hover": { backgroundColor: "#fb8c00" }, width: "100%" }}
          >
            Download Simulation
          </Button>
        </ListItem>
      </List>
    </Drawer>
  );
}
