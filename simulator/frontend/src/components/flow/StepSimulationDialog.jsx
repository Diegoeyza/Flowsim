import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Button,
  Typography,
  LinearProgress,
  TextField,
} from "@mui/material";
import { useSimulation } from "../../context/SimulationContext";
import CloseIcon from "@mui/icons-material/Close";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FastForwardIcon from "@mui/icons-material/FastForward";

export default function StepSimulationDialog({ open, onClose, processId }) {
  const [steps, setSteps] = useState(2);
  const [currentSteps, setCurrentSteps] = useState(0);
  const { simulationData } = useSimulation();

  if (!simulationData || !simulationData.elem_info?.length) {
    return (
      <Dialog open={open} onClose={onClose} fullWidth>
        <DialogTitle>No simulation data</DialogTitle>
      </Dialog>
    );
  }

  const dataArray = simulationData.elem_info; // array of step snapshots
  const maxStepIndex = dataArray.length - 1;
  const currentData = dataArray[currentSteps]; // object at current step
  const timeKeys = Object.keys(Object.values(currentData)[0] || {});

  // Convert to tableData
  const tableData = Object.entries(currentData).map(([component, values]) => {
    const newRow = { component };
    for (const [key, val] of Object.entries(values)) {
      newRow[key] = val !== null ? parseFloat(val) : null;
    }
    return newRow;
  });

  // Compute max for progress bars
  const maxValue = Math.max(
    ...Object.values(currentData).flatMap((row) =>
      timeKeys.map((key) =>
        row[key] !== null ? parseFloat(row[key]) : -Infinity
      )
    )
  );

  const computeProgress = (value) => {
    if (value === null || isNaN(value)) return 0;
    return (value / maxValue) * 100;
  };

  // Actions
  const sendStep = () => {
    if (currentSteps < maxStepIndex) {
      setCurrentSteps(currentSteps + 1);
    }
  };

  const sendSteps = () => {
    if (currentSteps < maxStepIndex) {
      setCurrentSteps((prev) =>
        Math.min(prev + (steps || 1), maxStepIndex)
      );
    }
  };

  const sendReset = () => {
    setCurrentSteps(0);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      slotProps={{
        paper: {
          sx: {
            width: "80%",
            maxWidth: "1000px",
            minWidth: "600px",
            backgroundColor: "#2c2c2c",
            color: "#f5f5f5",
            borderRadius: "16px",
            padding: "1.5rem",
          },
        },
      }}
    >
      {/* Title */}
      <DialogTitle sx={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff" }}>
        Step By Step Simulation (Step {currentSteps + 1} / {dataArray.length})
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent dividers>
        {/* Table container */}
        <Box
          sx={{
            backgroundColor: "#1e1e1e",
            border: "1px solid #555",
            borderRadius: "8px",
            minHeight: "300px",
            maxHeight: "500px",
            overflow: "auto",
            mb: 2,
          }}
        >
          <Box sx={{ minWidth: "max-content" }}>
            {/* Header */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: `repeat(${
                  timeKeys.length + 1
                }, minmax(120px, 1fr))`,
                borderBottom: "1px solid #555",
                position: "sticky",
                top: 0,
                background: "#2c2c2c",
                zIndex: 2,
              }}
            >
              <Box sx={{ p: 1, fontWeight: "bold", textAlign: "center" }}>
                Item
              </Box>
              {timeKeys.map((key) => (
                <Box
                  key={key}
                  sx={{
                    p: 1,
                    fontWeight: "bold",
                    textAlign: "center",
                    borderLeft: "1px solid #555",
                  }}
                >
                  {key}
                </Box>
              ))}
            </Box>

            {/* Rows */}
            {Object.entries(currentData).map(([rowName, rowValues]) => (
              <Box
                key={rowName}
                sx={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${
                    timeKeys.length + 1
                  }, minmax(120px, 1fr))`,
                  borderBottom: "1px solid #444",
                }}
              >
                <Box
                  sx={{
                    p: 1,
                    textAlign: "center",
                    fontWeight: 500,
                    borderRight: "1px solid #555",
                    background: "#2c2c2c",
                    position: "sticky",
                    left: 0,
                    zIndex: 1,
                  }}
                >
                  {rowName}
                </Box>

                {timeKeys.map((key) => {
                  const value =
                    rowValues[key] !== null ? parseFloat(rowValues[key]) : null;
                  const progress = computeProgress(value);

                  return (
                    <Box
                      key={key}
                      sx={{
                        p: 1,
                        textAlign: "center",
                        borderLeft: "1px solid #555",
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.5,
                        alignItems: "center",
                      }}
                    >
                      <Typography variant="body2">
                        {value !== null ? value.toFixed(4) : "-"}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                          width: "80%",
                          height: 8,
                          borderRadius: 1,
                          "& .MuiLinearProgress-bar": {
                            backgroundColor: "#00bfff",
                          },
                          backgroundColor: "#333",
                        }}
                      />
                    </Box>
                  );
                })}
              </Box>
            ))}
          </Box>
        </Box>

        {/* Controls */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <IconButton onClick={sendReset} color="warning">
            <RestartAltIcon fontSize="large" />
          </IconButton>

          <IconButton onClick={sendStep} color="success">
            <ArrowForwardIcon fontSize="large" />
          </IconButton>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              onClick={sendSteps}
              color="info"
              disabled={currentSteps >= maxStepIndex}
            >
              <FastForwardIcon fontSize="large" />
            </IconButton>
            <TextField
              size="small"
              type="text"
              value={steps}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "") {
                  setSteps("");
                  return;
                }
                const intVal = parseInt(val, 10);
                if (!isNaN(intVal) && intVal.toString() === val) {
                  setSteps(intVal);
                }
              }}
              slotProps={{
                inputMode: "numeric",
                pattern: "[0-9]*",
                min: 1,
              }}
              sx={{
                width: "80px",
                input: { color: "white", textAlign: "center" },
                "& .MuiOutlinedInput-root": {
                  "& fieldset": { borderColor: "#555" },
                  "&:hover fieldset": { borderColor: "#888" },
                },
              }}
            />
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
