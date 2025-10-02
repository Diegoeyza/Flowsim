import { useState } from "react";
import StatisticsTab from "../components/flow/StatisticsTab";
import SensorsInfo from "../components/flow/SensorsInfo";
import {
  Box,
  Button,
  LinearProgress,
  Typography,
  IconButton,
  Modal,
  Tooltip,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useSimulation } from "../context/SimulationContext";
import { useNavigate, useParams } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function SimulationResult() {
  const [tab, setTab] = useState("excel");
  const [selectedElement, setSelectedElement] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const { simulationData } = useSimulation();
  const navigate = useNavigate();
  const { processId, projectId } = useParams();

  if (!simulationData || !simulationData.elem_info)
    return <p>No simulation results yet.</p>;

  const data = simulationData.elem_info;
  const sensors = simulationData.sensor_info;
  console.log(sensors);
  const timeKeys = Object.keys(Object.values(data)[0] || {});

  // Map element ID to element object
  const elementMap = {};
  simulationData.elements.forEach((el) => {
    elementMap[el.id] = el;
  });

  // Sorting logic
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc")
      direction = "desc";
    setSortConfig({ key, direction });
  };

  // Prepare table rows with Total Time
  let tableRows = Object.entries(data).map(([rowName, rowValues]) => {
    const numericValues = Object.values(rowValues)
      .filter((v) => v !== null)
      .map((v) => parseFloat(v));
    const deltaTime =
      numericValues.length > 0
        ? Math.max(...numericValues) - Math.min(...numericValues)
        : 0;

    return { rowName, rowValues, deltaTime };
  });

  // Apply sorting if any
  if (sortConfig.key) {
    tableRows.sort((a, b) => {
      let valA =
        sortConfig.key === "Total Time"
          ? a.deltaTime
          : a.rowValues[sortConfig.key] ?? -Infinity;
      let valB =
        sortConfig.key === "Total Time"
          ? b.deltaTime
          : b.rowValues[sortConfig.key] ?? -Infinity;
      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }

  const maxValue = Math.max(
    ...Object.values(data).flatMap((row) =>
      timeKeys.map((key) =>
        row[key] !== null ? parseFloat(row[key]) : -Infinity
      )
    )
  );

  const maxDelta = Math.max(...tableRows.map((r) => r.deltaTime));

  const computeProgress = (current) =>
    current === null || isNaN(current) ? 0 : (current / maxValue) * 100;

  const computeDeltaProgress = (delta) =>
    delta === null || isNaN(delta)
      ? 0
      : maxDelta === 0
      ? 0
      : (delta / maxDelta) * 100;

  const downloadExcel = () => {
    // --- Simulation Results Sheet ---
    const exportData = tableRows.map(({ rowName, rowValues, deltaTime }) => ({
      component: rowName,
      ...rowValues,
      "Total Time": deltaTime,
    }));
    const wsSimulation = XLSX.utils.json_to_sheet(exportData);

    // --- Sensors Sheet ---
    let wsSensors = XLSX.utils.json_to_sheet([]);
    if (sensors && sensors.length > 0) {
      // Get all unique sensor keys
      const sensorKeys = Array.from(
        new Set(sensors.flatMap((snapshot) => Object.keys(snapshot)))
      );

      const groupedByTime = {};
      sensors.forEach((snapshot) => {
        let rowTime = null;
        for (const key of sensorKeys) {
          const entry = snapshot[key];
          if (entry) rowTime = entry.time || rowTime;
        }
        if (!rowTime) return;

        if (!groupedByTime[rowTime]) groupedByTime[rowTime] = {};
        for (const key of sensorKeys) {
          const entry = snapshot[key];
          if (entry && entry.val !== null && entry.val !== undefined) {
            groupedByTime[rowTime][key] = entry.val;
          }
        }
      });

      const timeSeries = Object.entries(groupedByTime)
        .map(([time, values]) => ({ Time: time, ...values }))
        .sort((a, b) => parseFloat(a.Time) - parseFloat(b.Time));

      wsSensors = XLSX.utils.json_to_sheet(timeSeries);
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSimulation, "Simulation Results");
    XLSX.utils.book_append_sheet(wb, wsSensors, "Sensors");

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, "simulation.xlsx");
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
          Excel Views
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
          variant={tab === "sensors" ? "contained" : "outlined"}
          onClick={() => setTab("sensors")}
          sx={{
            backgroundColor: tab === "sensors" ? "#ffa500" : "#2c2c2c",
            color: tab === "sensors" ? "#1e1e1e" : "#f5f5f5",
            "&:hover": { backgroundColor: "#ff8c00" },
          }}
        >
          Sensors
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
            <h2 style={{ margin: 0, textAlign: "center", mb: "4%" }}>
              Simulation Results in {simulationData.simConfig.timeStepUnit}{" "}
            </h2>
            <Box sx={{ minWidth: "max-content" }}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${
                    timeKeys.length + 2
                  }, minmax(120px, 1fr))`,
                  borderBottom: "1px solid #555",
                  position: "sticky",
                  mt: 2,
                  top: 0,
                  background: "#2c2c2c",
                  zIndex: 2,
                }}
              >
                <Box sx={{ p: 1, fontWeight: "bold", textAlign: "center" }}>
                  Item
                </Box>
                {timeKeys.map((key) => (
                  <Tooltip title="Click to sort asc/desc" arrow>
                    <Box
                      key={key}
                      sx={{
                        p: 1,
                        fontWeight: "bold",
                        textAlign: "center",
                        borderLeft: "1px solid #555",
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "#444" },
                      }}
                      onClick={() => handleSort(key)}
                    >
                      {key}{" "}
                      {sortConfig.key === key
                        ? sortConfig.direction === "asc"
                          ? "🔼"
                          : "🔽"
                        : null}
                    </Box>
                  </Tooltip>
                ))}
                <Tooltip title="Click to sort asc/desc" arrow>
                  <Box
                    sx={{
                      p: 1,
                      fontWeight: "bold",
                      textAlign: "center",
                      borderLeft: "1px solid #555",
                      backgroundColor: "#444",
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "#555" },
                    }}
                    onClick={() => handleSort("Total Time")}
                  >
                    Total Time{" "}
                    {sortConfig.key === "Total Time"
                      ? sortConfig.direction === "asc"
                        ? "🔼"
                        : "🔽"
                      : null}
                  </Box>
                </Tooltip>
              </Box>

              {/* Rows */}
              {tableRows.map(({ rowName, rowValues, deltaTime }) => {
                const isSelected = selectedElement?.id === rowName;
                return (
                  <Box
                    key={rowName}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${
                        timeKeys.length + 2
                      }, minmax(120px, 1fr))`,
                      borderBottom: "1px solid #444",
                      backgroundColor: isSelected
                        ? "rgba(0,191,255,0.2)"
                        : "transparent",
                      transition: "background-color 0.3s",
                    }}
                  >
                    {/* First column */}
                    <Tooltip title="Click to expand" arrow>
                      <Box
                        sx={{
                          p: 1,
                          textAlign: "center",
                          fontWeight: 500,
                          borderRight: "1px solid #555",
                          background: "#2c2c2c",
                          cursor: "pointer",
                          position: "sticky",
                          left: 0,
                          zIndex: 1,
                          "&:hover": { backgroundColor: "#444" },
                        }}
                        onClick={() =>
                          setSelectedElement(elementMap[rowName] || null)
                        }
                      >
                        {rowName}
                      </Box>
                    </Tooltip>

                    {timeKeys.map((key) => {
                      const value =
                        rowValues[key] !== null
                          ? parseFloat(rowValues[key])
                          : null;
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
                            value={computeProgress(value)}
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

        {tab === "stats" && (
          <StatisticsTab
            tableData={tableRows.map(({ rowName, rowValues, deltaTime }) => ({
              component: rowName,
              ...rowValues,
              "Total Time": deltaTime,
            }))}
          />
        )}

        {tab === "sensors" && <SensorsInfo sensors={sensors} />}
      </Box>

      {/* Selected element modal */}
      {selectedElement && (
        <Modal
          open={!!selectedElement}
          onClose={() => setSelectedElement(null)}
        >
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "400px",
              maxHeight: "70%",
              overflowY: "auto",
              backgroundColor: "#1e1e1e",
              border: "2px solid #00ff7f",
              borderRadius: 3,
              boxShadow: 24,
              p: 3,
            }}
          >
            <Typography variant="h6" sx={{ mb: 2, color: "#00ff7f" }}>
              Element Info: {selectedElement.id}
            </Typography>
            <pre
              style={{
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                color: "#00ff7f",
                fontFamily: "monospace",
                maxHeight: "300px",
                overflowY: "auto",
                backgroundColor: "#2c2c2c",
                padding: "1rem",
                borderRadius: "8px",
                border: "1px solid #00ff7f",
              }}
            >
              {JSON.stringify(selectedElement, null, 2)}
            </pre>
            <Button
              variant="contained"
              sx={{
                mt: 2,
                backgroundColor: "#00ff7f",
                color: "#1e1e1e",
                "&:hover": { backgroundColor: "#00e673" },
              }}
              onClick={() => setSelectedElement(null)}
            >
              Close
            </Button>
          </Box>
        </Modal>
      )}
    </Box>
  );
}
