import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Button,
  TextField,
} from "@mui/material";
import { API_URL } from "../../config";
import CloseIcon from "@mui/icons-material/Close";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FastForwardIcon from "@mui/icons-material/FastForward";

export default function StepSimulationDialog({ open, onClose, processId }) {
  const [steps, setSteps] = useState(2);

  const sendStep = async () => {
    if (!processId) {
      console.error("No processId provided!");
      return;
    }
    console.log(processId);
    try {
      await fetch(`${API_URL}/api/processes/${processId}/stepSim/step`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const sendSteps = async () => {
    if (!processId) {
      console.error("No processId provided!");
      return;
    }
    try {
      await fetch(`${API_URL}/api/processes/${processId}/stepSim/steps`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ steps }),
      });
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const sendReset = async () => {
    if (!processId) {
      console.error("No processId provided!");
      return;
    }
    try {
      await fetch(`${API_URL}/api/processes/${processId}/stepSim/reset`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error("Error:", err);
    }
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
        Step By Step Simulation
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
        {/* Excel-like container */}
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
          {/* Excel file / table */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              borderBottom: "1px solid #444",
            }}
          >
            {["A", "B", "C", "D", "E"].map((col) => (
              <Box
                key={col}
                sx={{
                  border: "1px solid #444",
                  textAlign: "center",
                  p: 1,
                  fontWeight: "bold",
                  background: "#333",
                }}
              >
                {col}
              </Box>
            ))}
          </Box>
          {[...Array(10)].map((_, rowIndex) => (
            <Box
              key={rowIndex}
              sx={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)" }}
            >
              {[...Array(5)].map((_, colIndex) => (
                <Box
                  key={colIndex}
                  sx={{
                    border: "1px solid #444",
                    textAlign: "center",
                    p: 1,
                  }}
                >
                  {`R${rowIndex + 1}C${colIndex + 1}`}
                </Box>
              ))}
            </Box>
          ))}
        </Box>

        {/* Controls */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <IconButton onClick={() => sendReset()} color="warning">
            <RestartAltIcon fontSize="large" />
          </IconButton>

          <IconButton onClick={() => sendStep()} color="success">
            <ArrowForwardIcon fontSize="large" />
          </IconButton>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              onClick={() => {
                if (steps === "" || steps === 0) setSteps(1);
                sendSteps();
              }}
              color="info"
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
