import { useState } from "react";
import { Box, Button, LinearProgress, Typography } from "@mui/material";
import { useSimulation } from "../context/SimulationContext";

export default function SimulationResult() {
  const [tab, setTab] = useState("excel"); // "excel" or "stats"
  const { simulationData } = useSimulation();
  console.log(simulationData.elem_info)
  console.log("last item")
  console.log(simulationData.elem_info)

  if (!simulationData || !simulationData.elem_info) 
    return <p>No simulation results yet.</p>;



  const data = simulationData.elem_info;
  console.log(data)

  // Get all column keys (time steps, e.g., t1, t2, t3)
  const timeKeys = Object.keys(Object.values(data)[0] || {});

  // Compute progress relative to previous row
  const computeProgress = (current, previous) => {
    if (current === null || previous === null) return 0;
    const diff = parseFloat(current) - parseFloat(previous);
    return diff > 0 ? diff : 0;
  };

  return (
    <Box
      sx={{
        backgroundColor: "#1e1e1e",
        color: "#f5f5f5",
        fontFamily: "Segoe UI, sans-serif",
        padding: 3,
        borderRadius: 2,
        minWidth: "320px",
        width: "90%",
        margin: "0 auto",
      }}
    >
      {/* Tabs */}
      <Box sx={{ display: "flex", gap: 2, marginBottom: 3 }}>
        <Button
          variant={tab === "excel" ? "contained" : "outlined"}
          onClick={() => setTab("excel")}
          sx={{
            backgroundColor: tab === "excel" ? "#00bfff" : "#2c2c2c",
            color: "#f5f5f5",
            "&:hover": { backgroundColor: "#00a5e6" },
          }}
        >
          Excel View
        </Button>
        <Button
          variant={tab === "stats" ? "contained" : "outlined"}
          onClick={() => setTab("stats")}
          sx={{
            backgroundColor: tab === "stats" ? "#00ff7f" : "#2c2c2c",
            color: "#1e1e1e",
            "&:hover": { backgroundColor: "#00e673" },
          }}
        >
          Statistics
        </Button>
      </Box>

      {tab === "excel" && (
        <Box sx={{ overflowX: "auto" }}>
          {/* Header */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: `repeat(${timeKeys.length + 1}, 1fr)`,
              borderBottom: "1px solid #555",
            }}
          >
            <Box sx={{ p: 1, fontWeight: "bold", textAlign: "center", background: "#2c2c2c" }}>
              Item
            </Box>
            {timeKeys.map((key) => (
              <Box
                key={key}
                sx={{
                  p: 1,
                  fontWeight: "bold",
                  textAlign: "center",
                  background: "#2c2c2c",
                  borderLeft: "1px solid #555",
                }}
              >
                {key}
              </Box>
            ))}
          </Box>

          {/* Rows */}
          {Object.entries(data).map(([rowName, rowValues], rowIndex, arr) => (
            <Box
              key={rowName}
              sx={{
                display: "grid",
                gridTemplateColumns: `repeat(${timeKeys.length + 1}, 1fr)`,
                borderBottom: "1px solid #444",
              }}
            >
              <Box
                sx={{
                  p: 1,
                  textAlign: "center",
                  fontWeight: 500,
                  borderRight: "1px solid #555",
                }}
              >
                {rowName}
              </Box>

              {timeKeys.map((key) => {
                const value = rowValues[key] !== null ? parseFloat(rowValues[key]) : null;
                const previousValue =
                  rowIndex > 0 ? parseFloat(arr[rowIndex - 1][1][key] || 0) : 0;
                const progress = computeProgress(value, previousValue);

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
                        "& .MuiLinearProgress-bar": { backgroundColor: "#00bfff" },
                        backgroundColor: "#333",
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>
      )}

      {tab === "stats" && (
        <Box sx={{ textAlign: "center", color: "#aaa" }}>
          <Typography variant="body1">Statistics tab content coming soon...</Typography>
        </Box>
      )}
    </Box>
  );
}
