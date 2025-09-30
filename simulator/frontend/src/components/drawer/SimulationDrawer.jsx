import { Drawer, List, ListItem, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function SimulationDrawer({
  open,
  onClose,
  elements = [],
  onStartSimulation,
  onConfigureSimulation,
  onSimulationStep,
  onShareSimulation,
  simulationData,
  projectId,
  processId,
}) {
  const navigate = useNavigate();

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

        <ListItem
          sx={{ justifyContent: "center", flexDirection: "column", gap: "8px" }}
        >
          <Button
            variant="contained"
            onClick={onConfigureSimulation}
            sx={{
              backgroundColor: "#2196f3",
              "&:hover": { backgroundColor: "#1976d2" },
              width: "100%",
            }}
          >
            Configure Simulation
          </Button>

          <Button
            variant="contained"
            onClick={() => onStartSimulation("full")}
            sx={{
              backgroundColor: "#4caf50",
              "&:hover": { backgroundColor: "#45a049" },
              width: "100%",
            }}
          >
            Start Simulation
          </Button>

          <Button
            variant="contained"
            onClick={() =>
              navigate(`/editor/${projectId}/${processId}/simulationResults`)
            }
            disabled={Array.isArray(simulationData?.elem_info)}
            sx={{
              backgroundColor: simulationData ? "#00bfff" : "#555",
              "&:hover": {
                backgroundColor: simulationData ? "#009edc" : "#555",
              },
              width: "100%",
            }}
          >
            View Simulation
          </Button>

          <Button
            variant="contained"
            onClick={onSimulationStep}
            sx={{
              backgroundColor: "#f94dffff",
              "&:hover": { backgroundColor: "#d811d8ff" },
              width: "100%",
            }}
          >
            Step By Step Simulation
          </Button>

          <Button
            variant="contained"
            onClick={onShareSimulation}
            sx={{
              backgroundColor: "#ffa500",
              "&:hover": { backgroundColor: "#e69500" },
              width: "100%",
            }}
          >
            Share Simulation
          </Button>
        </ListItem>
      </List>
    </Drawer>
  );
}
