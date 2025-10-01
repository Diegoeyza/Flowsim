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
import { Box, Button, LinearProgress, Typography } from "@mui/material";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function SharedSimulation() {
  const { simulationId } = useParams();
  const navigate = useNavigate();

  const [simulationData, setSimulationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [view, setView] = useState("process"); // "process" or "results"
  const [tab, setTab] = useState("excel"); // only for results: "excel" or "stats"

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

  // Process data
  const nodes = simulationData.config?.nodes || [];
  const edges = simulationData.config?.edges || [];

  // Results data
  const results = simulationData.result?.elem_info || {};
  const timeKeys = Object.keys(Object.values(results)[0] || {});

  // Table data with Delta Time
  const tableData = Object.entries(results).map(([component, values]) => {
    const newRow = { component };
    const numericValues = [];

    for (const [key, val] of Object.entries(values)) {
      const numVal = val !== null ? parseFloat(val) : null;
      newRow[key] = numVal;
      if (numVal !== null) numericValues.push(numVal);
    }

    // Delta Time = max - min
    const deltaTime =
      numericValues.length > 0
        ? Math.max(...numericValues) - Math.min(...numericValues)
        : 0;

    newRow["Total Time"] = deltaTime;
    return newRow;
  });

  //progress bar for the last col
  const maxDelta = Math.max(
    ...Object.values(results).map((row) => {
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

  const maxValue = Math.max(
    ...Object.values(results).flatMap((row) =>
      timeKeys.map((key) =>
        row[key] !== null ? parseFloat(row[key]) : -Infinity
      )
    )
  );

  const computeProgress = (current) => {
    if (current === null || isNaN(current)) return 0;
    return (current / maxValue) * 100;
  };

  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(tableData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Simulation");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, "simulation.xlsx");
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem",
          backgroundColor: "#2c2c2c",
          color: "#fff",
          height: "70px",
          boxSizing: "border-box",
        }}
      >
        <h2 style={{ margin: 0 }}>Shared Simulation</h2>
        <div style={{ display: "flex", gap: "1rem" }}>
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
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", backgroundColor: "#2c2c2c" }}>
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
                        color: "white",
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
                    {Object.entries(results).map(([rowName, rowValues]) => {
                      const numericValues = Object.values(rowValues)
                        .filter((v) => v !== null)
                        .map((v) => parseFloat(v));
                      const deltaTime =
                        numericValues.length > 0
                          ? Math.max(...numericValues) -
                            Math.min(...numericValues)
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
                              color: "white",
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
                                <Typography variant="body2" sx={{color:"white"}}>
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
                            <Typography variant="body2" sx={{color: "white"}}>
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
        )}
      </div>
    </div>
  );
}
