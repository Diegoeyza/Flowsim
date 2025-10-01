import { Box, Typography, Paper, IconButton, Tooltip } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function SensorsInfo({ sensors }) {
  if (!sensors || Object.keys(sensors).length === 0) {
    return (
      <Typography sx={{ color: "#aaa" }}>No sensor data available</Typography>
    );
  }

  const sensorEntries = Object.entries(sensors);

  const numericSensors = sensorEntries
    .filter(([_, value]) => !isNaN(parseFloat(value)))
    .map(([key, value]) => ({ name: key, value: parseFloat(value) }));

  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 4 }}>
      {/* Info button */}
      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
        <Tooltip title="The sensor format is [sensor type]-[parent component id]" arrow>
          <IconButton sx={{ color: "#00bfff" }}>
            <InfoOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Sensor list (all sensors) */}
      <Paper
        sx={{
          p: 2,
          backgroundColor: "#2c2c2c",
          color: "#f5f5f5",
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" sx={{ mb: 2, color: "#00bfff" }}>
          Sensor Values
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 1.5,
            maxHeight: 300,
            overflowY: "auto",
            pr: 1, // spacing for scrollbar
          }}
        >
          {sensorEntries.map(([key, value]) => (
            <Box
              key={key}
              sx={{
                p: 1.5,
                border: "1px solid #444",
                borderRadius: 1,
                backgroundColor: "#252525",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                "&:hover": { backgroundColor: "#333" },
              }}
            >
              <Typography sx={{ fontWeight: "bold" }}>{key}</Typography>
              <Typography
                sx={{ color: isNaN(value) ? "#0ff" : "#00ff7f", fontWeight: 500 }}
              >
                {value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Numeric chart (only numeric sensors) */}
      {numericSensors.length > 0 && (
        <Paper
          sx={{
            p: 2,
            backgroundColor: "#2c2c2c",
            color: "#f5f5f5",
            borderRadius: 2,
            height: 400,
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, color: "#00ff7f" }}>
            Numeric Sensor Chart
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={numericSensors}>
              <CartesianGrid strokeDasharray="3 3" stroke="#555" />
              <XAxis dataKey="name" stroke="#ccc" />
              <YAxis stroke="#ccc" />
              <RechartsTooltip
                contentStyle={{ backgroundColor: "#2c2c2c", border: "1px solid #555" }}
                labelStyle={{ color: "#fff" }}
              />
              <Bar dataKey="value" fill="#00bfff" />
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      )}
    </Box>
  );
}
