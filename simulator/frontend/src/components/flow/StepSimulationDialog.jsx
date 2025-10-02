import { useState, useEffect, useRef } from "react";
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
import StepSensors from "./StepSensors";
import CloseIcon from "@mui/icons-material/Close";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FastForwardIcon from "@mui/icons-material/FastForward";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";

export default function StepSimulationDialog({ open, onClose, processId }) {
  const [steps, setSteps] = useState(2);
  const [currentSteps, setCurrentSteps] = useState(0);
  const [tab, setTab] = useState("excel"); // "excel" or "logs"
  const [prevStep, setPrevStep] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const playIntervalRef = useRef(null);
  const [showSensorsDialog, setShowSensorsDialog] = useState(false);

  const { simulationData } = useSimulation();

  const logsRef = useRef(null);

  const dataArray = simulationData?.elem_info || [];
  const logsArray = simulationData?.logs || [];
  const sensors = simulationData?.sensor_info || [];
  const maxStepIndex = dataArray.length - 1;

  const currentData = dataArray[currentSteps] || {};
  const previousData = prevStep !== null ? dataArray[prevStep] || {} : {};
  const timeKeys = Object.keys(Object.values(currentData)[0] || {});

  const logsStep = Math.floor(currentSteps);
  const currentLogs = logsArray[logsStep] || [];
  const cumulativeLogs = [];
  const newLogIndexes = []; // store the indexes of logs added in the current step (building up cz its better as it does not explode the heap)

  for (let i = 0; i <= currentSteps; i++) {
    const logsStep = Math.floor(i);
    const stepLogs = Array.isArray(logsArray[logsStep])
      ? logsArray[logsStep]
      : [];
    stepLogs.forEach((log) => {
      cumulativeLogs.push(log);
      if (i === currentSteps) {
        newLogIndexes.push(cumulativeLogs.length - 1);
      }
    });
  }

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        setCurrentSteps((prev) => {
          if (prev < maxStepIndex) return prev + 1;
          setIsPlaying(false);
          return prev;
        });
      }, 1000);
    } else if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current);
      playIntervalRef.current = null;
    }

    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [isPlaying, maxStepIndex]);

  // Track previous step
  useEffect(() => {
    setPrevStep(currentSteps);
  }, [currentSteps]);

  // scroll logs to bottom on update
  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [cumulativeLogs]);

  // Max value across all rows for progress
  const maxValue = Math.max(
    ...Object.values(currentData).flatMap((row) =>
      Object.values(row)
        .filter((v) => v !== null)
        .map((v) => parseFloat(v))
    )
  );

  // Max delta across rows for delta progress
  const maxDelta = Math.max(
    ...Object.values(currentData).map((row) => {
      const numericValues = Object.values(row)
        .filter((v) => v !== null)
        .map((v) => parseFloat(v));
      return numericValues.length > 0
        ? Math.max(...numericValues) - Math.min(...numericValues)
        : 0;
    })
  );

  const computeProgress = (value) => {
    if (value === null || isNaN(value)) return 0;
    return (value / maxValue) * 100;
  };

  const computeDeltaProgress = (delta) => {
    if (delta === null || isNaN(delta)) return 0;
    return maxDelta === 0 ? 0 : (delta / maxDelta) * 100;
  };

  const sendStep = () => {
    if (currentSteps < maxStepIndex) setCurrentSteps(currentSteps + 1);
  };

  const sendSteps = () => {
    if (currentSteps < maxStepIndex)
      setCurrentSteps((prev) => Math.min(prev + (steps || 1), maxStepIndex));
  };

  const sendReset = () => setCurrentSteps(0);

  if (!dataArray.length) {
    return (
      <Dialog open={open} onClose={onClose} fullWidth>
        <DialogTitle>No simulation data</DialogTitle>
      </Dialog>
    );
  }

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

      {/* Tabs */}
      <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
        <Button
          variant={tab === "excel" ? "contained" : "outlined"}
          onClick={() => setTab("excel")}
          sx={{
            backgroundColor: tab === "excel" ? "#00bfff" : "#2c2c2c",
            color: "#f5f5f5",
            "&:hover": { backgroundColor: "#00a5e6" },
          }}
        >
          Excel
        </Button>
        <Button
          variant={tab === "logs" ? "contained" : "outlined"}
          onClick={() => setTab("logs")}
          sx={{
            backgroundColor: tab === "logs" ? "#00ff7f" : "#2c2c2c",
            color: tab === "logs" ? "#1e1e1e" : "#f5f5f5",
            "&:hover": { backgroundColor: "#00e673" },
          }}
        >
          Logs
        </Button>

        {/* Open Sensors Button */}
        <Button
          variant="outlined"
          onClick={() => setTab("sensors")}
          sx={{
            backgroundColor: tab === "sensors" ? "#fff700ff" : "#2c2c2c",
            color: tab === "sensors" ? "#1e1e1e" : "#f5f5f5",
            "&:hover": { backgroundColor: "#fff700ff" },
          }}
        >
          Sensors
        </Button>
      </Box>

      {/* Content */}
      <DialogContent dividers>
        {/* Excel Tab */}
        {tab === "excel" && (
          <Box
            sx={{
              backgroundColor: "#1e1e1e",
              border: "1px solid #555",
              borderRadius: "8px",
              minHeight: "300px",
              maxHeight: "500px",
              overflowY: "auto",
              mb: 2,
            }}
          >
            <Box sx={{ minWidth: "max-content" }}>
              {/* Header */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${
                    timeKeys.length + 2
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
                <Box
                  sx={{
                    p: 1,
                    fontWeight: "bold",
                    textAlign: "center",
                    borderLeft: "1px solid #555",
                    backgroundColor: "#444",
                  }}
                >
                  Total Time
                </Box>
              </Box>

              {/* Rows */}
              {Object.entries(currentData).map(([rowName, rowValues]) => {
                const numericValues = Object.values(rowValues)
                  .filter((v) => v !== null)
                  .map((v) => parseFloat(v));
                const deltaTime =
                  numericValues.length > 0
                    ? Math.max(...numericValues) - Math.min(...numericValues)
                    : 0;
                const deltaProgress = computeDeltaProgress(deltaTime);

                return (
                  <Box
                    key={rowName}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${
                        timeKeys.length + 2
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
                        rowValues[key] !== null
                          ? parseFloat(rowValues[key])
                          : null;
                      const prevValue =
                        previousData[rowName] &&
                        previousData[rowName][key] !== null
                          ? parseFloat(previousData[rowName][key])
                          : null;
                      const changed = prevValue !== null && value !== prevValue;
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
                            transition: "background-color 0.5s",
                            backgroundColor: changed
                              ? "rgba(0,191,255,0.3)"
                              : "transparent",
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

                    {/* Delta Time Column */}
                    <Box
                      sx={{
                        p: 1,
                        textAlign: "center",
                        borderLeft: "1px solid #555",
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.5,
                        alignItems: "center",
                        backgroundColor: "#444",
                        fontWeight: "bold",
                      }}
                    >
                      <Typography variant="body2">
                        {deltaTime.toFixed(4)}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={deltaProgress}
                        sx={{
                          width: "80%",
                          height: 8,
                          borderRadius: 1,
                          "& .MuiLinearProgress-bar": {
                            backgroundColor: "#00ff7f",
                          },
                          backgroundColor: "#333",
                        }}
                      />
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {/* Logs Tab */}
        {tab === "logs" && (
          <Box
            ref={logsRef}
            sx={{
              backgroundColor: "#1e1e1e",
              border: "1px solid #555",
              borderRadius: 2,
              minHeight: "300px",
              maxHeight: "500px",
              overflowY: "auto",
              p: 2,
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
          >
            {cumulativeLogs.length === 0 && (
              <Typography>No logs for this step.</Typography>
            )}

            {cumulativeLogs.map((log, idx) => {
              const isNew = newLogIndexes.includes(idx);

              return (
                <Box
                  key={idx}
                  sx={{
                    p: 1,
                    borderRadius: 1,
                    backgroundColor: isNew
                      ? "rgba(50,205,50,0.3)"
                      : "rgba(200,200,200,0.1)",
                    transition: "background-color 0.5s",
                    fontFamily: "monospace",
                  }}
                >
                  {log}
                </Box>
              );
            })}
          </Box>
        )}

        {tab === "sensors" && (
          <Box
            sx={{
              backgroundColor: "#1e1e1e",
              border: "1px solid #555",
              borderRadius: 2,
              Height: "500px",
              overflow: "auto",
              p: 2,
            }}
          >
            <StepSensors simArray={sensors} currentStep={currentSteps} />
          </Box>
        )}

        {/* Controls */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 2 }}>
          <IconButton onClick={sendReset} color="warning">
            <RestartAltIcon fontSize="large" />
          </IconButton>

          <IconButton
            onClick={togglePlay}
            color={isPlaying ? "error" : "primary"}
          >
            {isPlaying ? (
              <PauseIcon fontSize="large" />
            ) : (
              <PlayArrowIcon fontSize="large" />
            )}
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
              inputProps={{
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
