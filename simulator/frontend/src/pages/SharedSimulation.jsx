import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Atom } from "react-loading-indicators";
import { API_URL } from "../config";
import { ReactFlow, Background } from "@xyflow/react";
import GeneratorNode from "../components/nodes/GeneratorNode";
import QueueNode from "../components/nodes/QueueNode";
import SelectorNode from "../components/nodes/SelectorNode";
import TransporterNode from "../components/nodes/TransporterNode";
import ConsumerTransformerNode from "../components/nodes/ConsumerTransformerNode";
import OutputNode from "../components/nodes/OutputNode";
import StatisticsTab from "../components/flow/StatisticsTab";
import SensorsInfo from "../components/flow/SensorsInfo";
import {
  Box,
  Button,
  LinearProgress,
  Typography,
  Tooltip,
  Modal,
} from "@mui/material";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function SharedSimulation() {
  const { simulationId } = useParams();
  const navigate = useNavigate();

  const [simulationData, setSimulationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [view, setView] = useState("process"); // "process" or "results"
  const [tab, setTab] = useState("excel"); // "excel" or "stats"
  const [selectedElement, setSelectedElement] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [sensors, setSensors] = useState([]);

  useEffect(() => {
    const fetchSimulation = async () => {
      try {
        const res = await fetch(`${API_URL}/api/simulations/${simulationId}`);
        if (!res.ok)
          throw new Error(`Failed to fetch simulation: ${res.status}`);
        const data = await res.json();
        setSimulationData(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSimulation();
  }, [simulationId]);

  useEffect(() => {
    if (simulationData) {
      setSensors(
        simulationData.result.sensors || simulationData.result.sensor_info || []
      );
      console.log(simulationData);
    }
  }, [simulationData]);

  if (loading)
    return (
      <div
        style={{ display: "flex", justifyContent: "center", marginTop: "2rem" }}
      >
        <Atom color="#32cd32" size="medium" />
      </div>
    );

  if (error)
    return (
      <div style={{ color: "red", textAlign: "center", marginTop: "2rem" }}>
        {error}
      </div>
    );

  const nodeTypes = {
    Generator: GeneratorNode,
    Queue: QueueNode,
    Selector: SelectorNode,
    Transporter: TransporterNode,
    "Consumer/Transformer": ConsumerTransformerNode,
    Output: OutputNode,
  };

  const nodes = simulationData.config?.nodes || [];
  const edges = simulationData.config?.edges || [];
  const results = simulationData.result?.elem_info || {};
  const timeKeys = Object.keys(Object.values(results)[0] || {});

  // Map element ID to element object for modal
  const elementMap = {};
  simulationData.result.elements.forEach((el) => {
    elementMap[el.id] = el;
  });

  // Prepare table rows with delta time
  let tableRows = Object.entries(results).map(([rowName, rowValues]) => {
    const numericValues = Object.values(rowValues)
      .filter((v) => v !== null)
      .map((v) => parseFloat(v));
    const deltaTime =
      numericValues.length > 0
        ? Math.max(...numericValues) - Math.min(...numericValues)
        : 0;
    return { rowName, rowValues, deltaTime };
  });

  // Sorting
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc")
      direction = "desc";
    setSortConfig({ key, direction });
  };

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
    ...Object.values(results).flatMap((row) =>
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
    // --- Simulation Sheet ---
    const exportData = tableRows.map(({ rowName, rowValues, deltaTime }) => ({
      component: rowName,
      ...rowValues,
      "Total Time": deltaTime,
    }));
    const wsSimulation = XLSX.utils.json_to_sheet(exportData);

    const headerRange = XLSX.utils.decode_range(wsSimulation["!ref"]);
    for (let C = headerRange.s.c; C <= headerRange.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!wsSimulation[cellAddress]) continue;
      wsSimulation[cellAddress].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "1E1E1E" } },
        alignment: { horizontal: "center" },
      };
    }

    wsSimulation["!cols"] = Object.keys(exportData[0]).map(() => ({ wch: 15 }));

    // --- Sensors Sheet ---
    let wsSensors = XLSX.utils.json_to_sheet([]);
    if (sensors && sensors.length > 0) {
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

      const sensorHeaderRange = XLSX.utils.decode_range(wsSensors["!ref"]);
      for (let C = sensorHeaderRange.s.c; C <= sensorHeaderRange.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c: C });
        if (!wsSensors[cellAddress]) continue;
        wsSensors[cellAddress].s = {
          font: { bold: true, color: { rgb: "00BFFF" } },
          fill: { fgColor: { rgb: "2C2C2C" } },
          alignment: { horizontal: "center" },
        };
      }
      wsSensors["!cols"] = Object.keys(timeSeries[0]).map(() => ({ wch: 15 }));
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSimulation, "Simulation Results");
    XLSX.utils.book_append_sheet(wb, wsSensors, "Sensors");

    const wbout = XLSX.write(wb, {
      bookType: "xlsx",
      type: "array",
      cellStyles: true,
    });
    saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      "simulation.xlsx"
    );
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
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem",
          backgroundColor: "#2c2c2c",
          color: "#fff",
        }}
      >
        <Typography variant="h5">Shared Simulation</Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="contained"
            onClick={() => setView("process")}
            sx={{
              backgroundColor: view === "process" ? "#32cd32" : "#444",
              color: "#1e1e1e",
              fontWeight: "bold",
            }}
          >
            View Process
          </Button>
          <Button
            variant="contained"
            onClick={() => setView("results")}
            sx={{
              backgroundColor: view === "results" ? "#32cd32" : "#444",
              color: "#1e1e1e",
              fontWeight: "bold",
            }}
          >
            View Results
          </Button>
        </Box>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {view === "process" && (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            panOnDrag
            zoomOnScroll
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            style={{ flex: 1 }}
          >
            <Background />
          </ReactFlow>
        )}

        {view === "results" && (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* Tabs */}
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

            {/* Scrollable Results */}
            <Box sx={{ flex: 1, overflowY: "scroll", overflowX: "auto" }}>
              {tab === "excel" && (
                <Box
                  sx={{
                    width: "calc(100% - 32px)",
                    height: "calc(100% - 80px)",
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
                      <Box
                        sx={{ p: 1, fontWeight: "bold", textAlign: "center" }}
                      >
                        Item
                      </Box>
                      {timeKeys.map((key) => (
                        <Tooltip title="Click to sort asc/desc" key={key} arrow>
                          <Box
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
                    {tableRows.map(({ rowName, rowValues, deltaTime }) => (
                      <Box
                        key={rowName}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: `repeat(${
                            timeKeys.length + 2
                          }, minmax(120px, 1fr))`,
                          borderBottom: "1px solid #444",
                          backgroundColor:
                            selectedElement?.id === rowName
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
                            onClick={() => {
                              setSelectedElement(elementMap[rowName] || null);
                            }}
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
                    ))}
                  </Box>
                </Box>
              )}
              {tab === "stats" && (
                <StatisticsTab
                  tableData={tableRows.map(
                    ({ rowName, rowValues, deltaTime }) => ({
                      component: rowName,
                      ...rowValues,
                      "Total Time": deltaTime,
                    })
                  )}
                />
              )}
              {tab === "sensors" && <SensorsInfo sensors={sensors} />}
            </Box>
          </Box>
        )}
      </Box>

      {/* Modal for selected element */}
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
