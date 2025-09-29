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

  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(tableData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Simulation");

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, "simulation.xlsx");
  };

  if (!simulationData || !simulationData.elem_info)
    return <p>No simulation results yet.</p>;

  const data = simulationData.elem_info;
  const timeKeys = Object.keys(Object.values(data)[0] || {});

  const tableData = Object.entries(data).map(([component, values]) => {
    const newRow = { component };
    for (const [key, val] of Object.entries(values)) {
      newRow[key] = val !== null ? parseFloat(val) : null; // keep nulls
    }
    return newRow;
  });

  // Find the maximum numeric value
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

      {/* Navbar / Tabs pinned on top */}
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
      <Box
        sx={{
          flex: 1,
          overflowY: "scroll",
          overflowX: "auto",
        }}
      >
        {tab === "excel" && (
          <Box
            sx={{
              width: "calc(100% - 32px)", // leave some padding from sides
              height: "calc(100% - 120px)", // leave room for navbar & padding
              overflow: "auto", // both scrolls
              margin: "0 auto",
              border: "1px solid #555",
              borderRadius: 2,
              background: "#1e1e1e",
            }}
          >
            {/* Inner container with min-width to enable horizontal scroll */}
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
              {Object.entries(data).map(([rowName, rowValues]) => (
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
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {tab === "stats" && <StatisticsTab tableData={tableData} />}
      </Box>
    </Box>
  );
}
