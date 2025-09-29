import { Box, Typography } from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function StatisticsTab({ tableData }) {
  if (!tableData || tableData.length === 0) {
    return <Typography sx={{ color: "#aaa" }}>No statistics available</Typography>;
  }

  const nodeKeys = Object.keys(tableData[0]).filter((k) => k !== "component");

  // helper to extract base element name (strip trailing numbers)
  const getBaseName = (name) => name.replace(/\s*\d+$/, "");

  // group data by base element
  const groupedDataMap = {};
  tableData.forEach((row) => {
    const base = getBaseName(row.component);
    if (!groupedDataMap[base]) groupedDataMap[base] = {};
    nodeKeys.forEach((node) => {
      const val = row[node] !== null ? parseFloat(row[node]) : null;
      if (!groupedDataMap[base][node]) groupedDataMap[base][node] = 0;
      if (val !== null) groupedDataMap[base][node] += val;
    });
  });

  const groupedData = Object.entries(groupedDataMap).map(([base, values]) => ({
    component: base,
    ...values,
  }));


  // helper to generate neon colors cz there are more nodes than colors
  const generateNeonColors = (n) => {
    const colors = [];
    for (let i = 0; i < n; i++) {
      const hue = Math.floor((360 * i) / n);
      colors.push(`hsl(${hue}, 100%, 50%)`);
    }
    return colors;
  };

  const colors = generateNeonColors(nodeKeys.length);


  // Average per Node
  const avgPerNode = nodeKeys.map((node) => {
    const total = groupedData.reduce((sum, el) => sum + (el[node] || 0), 0);
    return { node, avg: total / groupedData.length };
  });

  // Maximum per Node
  const maxPerNode = nodeKeys.map((node) => {
    const max = Math.max(...groupedData.map((el) => el[node] || 0));
    return { node, max };
  });

  // Prepare data for stacked percentages per element
  const stackedData = groupedData.map((el) => {
    const total = nodeKeys.reduce((sum, k) => sum + (el[k] || 0), 0) || 1; // avoid div by 0
    const obj = { component: el.component };
    nodeKeys.forEach((k) => {
      obj[k] = ((el[k] || 0) / total) * 100;
    });
    return obj;
  });

  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 6 }}>
      {/* Chart 1: Total per Element */}
      <Box sx={{ height: 400 }}>
        <Typography variant="h6" sx={{ color: "#fff", mb: 2 }}>
          Total per Element
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={groupedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="component" stroke="#fff" />
            <YAxis stroke="#fff" domain={[0, "dataMax"]} />
            <Tooltip contentStyle={{ background: "#2c2c2c", border: "none", color: "#fff" }} />
            <Legend wrapperStyle={{ color: "#fff" }} />
            <Bar dataKey={(d) => nodeKeys.reduce((sum, k) => sum + (d[k] || 0), 0)} fill="#00e6ff" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 2: Node distribution */}
      <Box sx={{ height: 400 }}>
        <Typography variant="h6" sx={{ color: "#fff", mb: 2 }}>
          Node Distribution Across Elements
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={groupedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="component" stroke="#fff" />
            <YAxis stroke="#fff" domain={[0, "dataMax"]} />
            <Tooltip contentStyle={{ background: "#2c2c2c", border: "none", color: "#fff" }} />
            <Legend wrapperStyle={{ color: "#fff" }} />
            {nodeKeys.map((node, i) => (
              <Bar key={node} dataKey={node} fill={colors[i % colors.length]} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 3: Node trends */}
      <Box sx={{ height: 400 }}>
        <Typography variant="h6" sx={{ color: "#fff", mb: 2 }}>
          Node Trends
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={groupedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="component" stroke="#fff" />
            <YAxis stroke="#fff" domain={[0, "dataMax"]} />
            <Tooltip contentStyle={{ background: "#2c2c2c", border: "none", color: "#fff" }} />
            <Legend wrapperStyle={{ color: "#fff" }} />
            {nodeKeys.map((node, i) => (
              <Line
                key={node}
                type="monotone"
                dataKey={node}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                dot={false}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 4: Average per Node */}
      <Box sx={{ height: 300 }}>
        <Typography variant="h6" sx={{ color: "#fff", mb: 2 }}>
          Average Value per Node
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={avgPerNode}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="node" stroke="#fff" />
            <YAxis stroke="#fff" domain={[0, "dataMax"]} />
            <Tooltip contentStyle={{ background: "#2c2c2c", border: "none", color: "#fff" }} />
            <Bar dataKey="avg" fill="#39ff14" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 5: Maximum per Node */}
      <Box sx={{ height: 300 }}>
        <Typography variant="h6" sx={{ color: "#fff", mb: 2 }}>
          Maximum Value per Node
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={maxPerNode}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="node" stroke="#fff" />
            <YAxis stroke="#fff" domain={[0, "dataMax"]} />
            <Tooltip contentStyle={{ background: "#2c2c2c", border: "none", color: "#fff" }} />
            <Bar dataKey="max" fill="#ff00ff" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 6: Element contribution breakdown */}
      <Box sx={{ height: 400 }}>
        <Typography variant="h6" sx={{ color: "#fff", mb: 2 }}>
          Element Contribution (%) by Node
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stackedData} stackOffset="expand">
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="component" stroke="#fff" />
            <YAxis stroke="#fff" tickFormatter={(v) => `${v.toFixed(0)}%`} />
            <Tooltip contentStyle={{ background: "#2c2c2c", border: "none", color: "#fff" }} />
            <Legend wrapperStyle={{ color: "#fff" }} />
            {nodeKeys.map((node, i) => (
              <Bar
                key={node}
                dataKey={node}
                stackId="a"
                fill={colors[i % colors.length]}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
