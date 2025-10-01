import { useState } from "react";
import StatisticsTab from "../components/flow/StatisticsTab";
import {
  Box,
  Button,
  LinearProgress,
  Typography,
  IconButton,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useSimulation } from "../context/SimulationContext";
import { useNavigate, useParams } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function SimulationResult() {
  const [tab, setTab] = useState("excel"); // "excel" or "stats"
  const { simulationData } = useSimulation();
  const navigate = useNavigate();
  const { processId, projectId } = useParams();

  if (!simulationData || !simulationData.elem_info)
    return <p>No simulation results yet.</p>;

  const data = simulationData.elem_info;
  const timeKeys = Object.keys(Object.values(data)[0] || {});

  // Prepare table data with Delta Time
  const tableData = Object.entries(data).map(([component, values]) => {
    const newRow = { component };
    const numericValues = [];
    for (const [key, val] of Object.entries(values)) {
      const numVal = val !== null ? parseFloat(val) : null;
      newRow[key] = numVal;
      if (numVal !== null) numericValues.push(numVal);
    }
    const deltaTime =
      numericValues.length > 0
        ? Math.max(...numericValues) - Math.min(...numericValues)
        : 0;
    newRow["Total Time"] = deltaTime;
    return newRow;
  });

  //progress bar for the last col
  const maxDelta = Math.max(
    ...Object.values(data).map((row) => {
      const numericValues = Object.values(row)
        .filter((v) => v !== null)
        .map((v) => parseFloat(v));
      return numericValues.length > 0
        ? Math.max(...numericValues) - Math.min(...numericValues)
        : 0;
    })
  );

  const computeDeltaProgress = (delta) => {
    if (delta === null || isNaN(delta)) return 0;
    return maxDelta === 0 ? 0 : (delta / maxDelta) * 100;
  };

  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(tableData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Simulation");

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, "simulation.xlsx");
  };

  // Find the maximum numeric value for progress bars
  const maxValue = Math.max(
    ...Object.values(data).flatMap((row) =>
      timeKeys.map((key) =>
        row[key] !== null ? parseFloat(row[key]) : -Infinity
      )
    )
  );

  const computeProgress = (current) => {
    if (current === null || isNaN(current)) return 0;
    return (current / maxValue) * 100;
  };

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#1e1e1e",
        color: "#f5f5f5",
        fontFamily: "Segoe UI, sans-serif",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Back arrow */}
      <IconButton
        onClick={() =>
          navigate(`/editor/${projectId}/${processId}?process_id=${processId}`)
        }
        sx={{
          position: "absolute",
          top: "1rem",
          left: "1rem",
          color: "white",
          zIndex: 3,
        }}
      >
        <ArrowBackIcon />
      </IconButton>

      {/* Navbar / Tabs */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          p: 2,
          flexShrink: 0,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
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
            color: tab === "stats" ? "#1e1e1e" : "#f5f5f5",
            "&:hover": { backgroundColor: "#00e673" },
          }}
        >
          Statistics
        </Button>
        <Button
          variant="contained"
          onClick={downloadExcel}
          sx={{
            backgroundColor: "#bbb800ff",
            color: "#fff",
            "&:hover": { backgroundColor: "#77762aff" },
          }}
        >
          Download Excel
        </Button>
      </Box>

      {/* Scrollable content */}
      <Box sx={{ flex: 1, overflowY: "scroll", overflowX: "auto" }}>
        {tab === "excel" && (
          <Box
            sx={{
              width: "calc(100% - 32px)",
              height: "calc(100% - 120px)",
              overflow: "auto",
              margin: "0 auto",
              border: "1px solid #555",
              borderRadius: 2,
              background: "#1e1e1e",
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
              {Object.entries(data).map(([rowName, rowValues]) => {
                const numericValues = Object.values(rowValues)
                  .filter((v) => v !== null)
                  .map((v) => parseFloat(v));
                const deltaTime =
                  numericValues.length > 0
                    ? Math.max(...numericValues) - Math.min(...numericValues)
                    : 0;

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
                        value={computeDeltaProgress(deltaTime)}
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

        {tab === "stats" && <StatisticsTab tableData={tableData} />}
      </Box>
    </Box>
  );
}
