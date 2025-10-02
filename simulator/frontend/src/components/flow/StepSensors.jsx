import { Box, Typography, Paper, IconButton, Tooltip } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

export default function StepSensors({ simArray, currentStep }) {
  if (!simArray || simArray.length === 0) {
    return (
      <Typography sx={{ color: "#aaa" }}>No sensor data available</Typography>
    );
  }

  const cumulativeSensors = simArray.slice(0, currentStep + 1);

  const sensorKeys = Array.from(
    new Set(cumulativeSensors.flatMap((snapshot) => Object.keys(snapshot)))
  );

  const groupedByTime = {};
  cumulativeSensors.forEach((snapshot) => {
    let rowTime = null;
    for (const key of sensorKeys) {
      const entry = snapshot[key];
      if (entry) rowTime = entry.time ?? rowTime;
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
    .map(([time, values]) => ({ time, ...values }))
    .sort((a, b) => parseFloat(a.time) - parseFloat(b.time));

  const formatValue = (val) => {
    if (val === null || val === undefined) return "-";
    if (!isNaN(val)) {
      const num = parseFloat(val);
      return Number.isInteger(num) ? num : parseFloat(num.toString());
    }
    return val;
  };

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
          maxHeight: 400,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Typography variant="h6" sx={{ mb: 2, color: "#00bfff" }}>
          Sensor Time Series (Step {currentStep + 1})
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
                zIndex: 10,
              },
              "& tr:nth-of-type(even)": { backgroundColor: "#252525" },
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
    </Box>
  );
}
