import { Drawer, List, ListItem, Typography, Button, TextField, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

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
  const [sharedUrl, setSharedUrl] = useState("");

  const canViewSimulation = simulationData?.elem_info && !Array.isArray(simulationData.elem_info) && Object.keys(simulationData.elem_info).length > 0 && simulationData?.logs?.length>0;

  const handleShareSimulation = async () => {
    if (!canViewSimulation) return;
    try {
      const url = await onShareSimulation();
      setSharedUrl(url);
    } catch (err) {
      console.error(err);
      setSharedUrl("Error generating shared URL");
    }
  };

  const buttonStyle = {
    width: "100%",
    borderRadius: "12px",
    fontWeight: 600,
    textTransform: "none",
    padding: "0.75rem",
    boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
    transition: "all 0.3s ease",
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      sx={{
        "& .MuiDrawer-paper": {
          minWidth: "28%",
          backgroundColor: "#1e1e1e",
          color: "#f5f5f5",
          padding: "1.5rem",
          borderRadius: "0 16px 16px 0",
        },
      }}
    >
      <List>
        <ListItem>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.3rem", letterSpacing: "0.5px" }}>
            Simulation
          </Typography>
        </ListItem>

        <ListItem sx={{ flexDirection: "column", gap: "12px" }}>
          {/* Configure Simulation */}
          <Button
            variant="contained"
            onClick={onConfigureSimulation}
            sx={{
              ...buttonStyle,
              background: "linear-gradient(45deg, #2196f3, #21cbf3)",
              "&:hover": { background: "linear-gradient(45deg, #1976d2, #1ca8d9)" },
            }}
          >
            Configure Simulation
          </Button>

          {/* Step By Step Simulation (moved above start) */}
          <Button
            variant="contained"
            onClick={onSimulationStep}
            sx={{
              ...buttonStyle,
              background: "linear-gradient(45deg, #f94dff, #f94da0)",
              "&:hover": { background: "linear-gradient(45deg, #d811d8, #c218c2)" },
            }}
          >
            Step By Step Simulation
          </Button>

          {/* Start Simulation */}
          <Button
            variant="contained"
            onClick={() => onStartSimulation("full")}
            sx={{
              ...buttonStyle,
              background: "linear-gradient(45deg, #4caf50, #81c784)",
              "&:hover": { background: "linear-gradient(45deg, #45a049, #66bb6a)" },
            }}
          >
            Start Simulation
          </Button>

          {/* View Simulation */}
          <Button
            variant="contained"
            onClick={() => navigate(`/editor/${projectId}/${processId}/simulationResults`)}
            disabled={!canViewSimulation}
            sx={{
              ...buttonStyle,
              background: canViewSimulation
                ? "linear-gradient(45deg, #00bfff, #00e5ff)"
                : "#555",
              "&:hover": {
                background: canViewSimulation ? "linear-gradient(45deg, #009edc, #00c4e6)" : "#555",
              },
            }}
          >
            View Simulation
          </Button>

          {/* Share Simulation */}
          <Button
            variant="contained"
            onClick={handleShareSimulation}
            disabled={!canViewSimulation}
            sx={{
              ...buttonStyle,
              background: canViewSimulation
                ? "linear-gradient(45deg, #ffa500, #ffc107)"
                : "#555",
              "&:hover": {
                background: canViewSimulation
                  ? "linear-gradient(45deg, #e69500, #ffb300)"
                  : "#555",
              },
            }}
          >
            Share Simulation
          </Button>

          {/* Display shared URL */}
          {sharedUrl && (
            <Box sx={{ width: "100%", mt: 1 }}>
              <TextField
                value={sharedUrl}
                variant="outlined"
                size="small"
                fullWidth
                slotProps={{ readOnly: true }}
                sx={{
                  backgroundColor: "#2c2c2c",
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#555" },
                  "& .MuiInputBase-input": { color: "#fff", fontWeight: 500 },
                }}
              />
            </Box>
          )}
        </ListItem>
      </List>
    </Drawer>
  );
}
