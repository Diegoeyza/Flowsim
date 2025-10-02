import { Box, Typography, Paper, IconButton, Tooltip } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

export default function SensorsInfo({ sensors }) {
  if (!sensors || sensors.length === 0) {
    return (
      <Typography sx={{ color: "#aaa" }}>No sensor data available</Typography>
    );
  }

  // Helper: format numbers by removing  zeros
  const formatValue = (val) => {
    if (val === null || val === undefined) return "-";
    if (!isNaN(val)) {
      const num = parseFloat(val);
      return Number.isInteger(num) ? num : parseFloat(num.toString());
    }
    return val;
  };

  const sensorKeys = Array.from(
    new Set(sensors.flatMap((snapshot) => Object.keys(snapshot)))
  );

  // Consolidate rows: group by time, keep the last value for each sensor
  const groupedByTime = {};
  sensors.forEach((snapshot) => {
    let rowTime = null;
    for (const key of sensorKeys) {
      const entry = snapshot[key];
      if (entry) {
        rowTime = entry.time || rowTime;
      }
    }
    if (!rowTime) return;

    if (!groupedByTime[rowTime]) {
      groupedByTime[rowTime] = {};
    }

    for (const key of sensorKeys) {
      const entry = snapshot[key];
      if (entry && entry.val !== null) {
        groupedByTime[rowTime][key] = entry.val; // overwrite with last seen value (we have dups of time because our sim is by events)
      }
    }
  });

  // Convert to array for table/chart rendering
  const timeSeries = Object.entries(groupedByTime)
    .map(([time, values]) => ({ time, ...values }))
    .sort((a, b) => parseFloat(a.time) - parseFloat(b.time));

  // Numeric-only sensors for graphs cz str breaks it
  const numericSensorKeys = sensorKeys.filter((key) =>
    timeSeries.some((row) => !isNaN(parseFloat(row[key])))
  );

  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 4 }}>
      {/* Info button */}
      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
        <Tooltip
          title="The sensor format is [sensor type]-[parent component id]"
          arrow
        >
          <IconButton sx={{ color: "#00bfff" }}>
            <InfoOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Sensor table */}
      <Paper
        sx={{
          p: 2,
          backgroundColor: "#2c2c2c",
          color: "#f5f5f5",
          borderRadius: 2,
          maxHeight: 300,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Typography variant="h6" sx={{ mb: 2, color: "#00bfff" }}>
          Sensor Time Series
        </Typography>

        <Box sx={{ flex: 1, overflow: "auto" }}>
          <Box
            component="table"
            sx={{
              minWidth: "100%",
              borderCollapse: "collapse",
              "& td, & th": {
                border: "1px solid #444",
                padding: "6px 8px",
                textAlign: "center",
              },
              "& th": {
                backgroundColor: "#1e1e1e",
                color: "#00bfff",
                position: "sticky",
                top: 0,
                zIndex: 2,
              },
              "& tr:nth-of-type(even)": {
                backgroundColor: "#252525",
              },
            }}
          >
            <thead>
              <tr>
                <th>Time</th>
                {sensorKeys.map((key) => (
                  <th key={key}>{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSeries.map((row, idx) => (
                <tr key={idx}>
                  <td>{formatValue(row.time)}</td>
                  {sensorKeys.map((key) => (
                    <td key={key}>
                      {row[key] !== null && row[key] !== undefined
                        ? formatValue(row[key])
                        : "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </Box>
        </Box>
      </Paper>

      {/* Line charts */}
      {numericSensorKeys.length > 0 && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {numericSensorKeys.map((sensorKey) => (
            <Paper
              key={sensorKey}
              sx={{
                p: 2,
                backgroundColor: "#2c2c2c",
                color: "#f5f5f5",
                borderRadius: 2,
                height: 300,
              }}
            >
              <Typography variant="h6" sx={{ mb: 2, color: "#00ff7f" }}>
                {sensorKey} Over Time
              </Typography>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={timeSeries.map((row) => ({
                    ...row,
                    [sensorKey]: isNaN(parseFloat(row[sensorKey]))
                      ? null
                      : parseFloat(row[sensorKey]),
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                  <XAxis
                    dataKey="time"
                    stroke="#ccc"
                    tickFormatter={(value) => formatValue(value)}
                  />
                  <YAxis stroke="#ccc" />
                  <RechartsTooltip
                    formatter={(value) => formatValue(value)}
                    labelFormatter={(label) => formatValue(label)}
                    contentStyle={{
                      backgroundColor: "#2c2c2c",
                      border: "1px solid #555",
                    }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey={sensorKey}
                    stroke="#00bfff"
                    dot={false}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
}
