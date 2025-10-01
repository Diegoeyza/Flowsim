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
    return (
      <Typography sx={{ color: "#aaa" }}>No statistics available</Typography>
    );
  }

  // Find best candidate for time column
  const firstRowKeys = Object.keys(tableData[0] || {});
  const timeKey =
    firstRowKeys.find((k) => /total\s*time/i.test(k)) ||
    firstRowKeys.find((k) => /\btime\b/i.test(k)) ||
    null;

  // Node columns: exclude "component" and the time column ( "Total Time" cz its not a node)
  const nodeKeys = Object.keys(tableData[0]).filter(
    (k) => k !== "component" && k !== timeKey && k !== "Total Time"
  );

  // helper to extract base element name (strip trailing numbers)
  const getBaseName = (name) =>
    typeof name === "string" ? name.replace(/\s*\d+$/, "") : name;

  // Group data by base element (absolute totals per node)
  const groupedDataMap = {};
  tableData.forEach((row) => {
    const base = getBaseName(row.component);
    if (!groupedDataMap[base]) groupedDataMap[base] = {};
    nodeKeys.forEach((node) => {
      const raw = row[node];
      const val =
        raw === null || raw === undefined || raw === ""
          ? 0
          : parseFloat(raw) || 0;
      if (!groupedDataMap[base][node]) groupedDataMap[base][node] = 0;
      groupedDataMap[base][node] += val;
    });
  });

  const groupedData = Object.entries(groupedDataMap).map(([base, values]) => ({
    component: base,
    ...values,
  }));

  // element names (base)
  const elementNames = Object.keys(groupedDataMap);

  // helper to generate neon colors cz the user can have a shit ton of nodes
  const generateNeonColors = (n) => {
    const colors = [];
    for (let i = 0; i < n; i++) {
      const hue = Math.floor((360 * i) / Math.max(1, n));
      colors.push(`hsl(${hue}, 100%, 50%)`);
    }
    return colors;
  };

  const colors = generateNeonColors(
    Math.max(nodeKeys.length, elementNames.length)
  );

  // groupedData with totals (for ch 1)
  const groupedDataWithTotals = groupedData.map((d) => ({
    ...d,
    total: nodeKeys.reduce((s, k) => s + (d[k] || 0), 0),
  }));

  // avg per Node
  const avgPerNode = nodeKeys.map((node) => {
    const total = groupedData.reduce((sum, el) => sum + (el[node] || 0), 0);
    return { node, avg: total / Math.max(1, groupedData.length) };
  });

  // Maximum per Node
  const maxPerNode = nodeKeys.map((node) => {
    const max = Math.max(...groupedData.map((el) => el[node] || 0));
    return { node, max };
  });

  // --- ACCUMULATED DATA PREPARATION ---

  // copy and sort table rows by time (if no timeKey, fall back to original order)
  const rowsWithTime = tableData
    .map((r, i) => {
      let minTime = Infinity;
      nodeKeys.forEach((k) => {
        const val = r[k];
        if (val !== null && val !== undefined && val !== "") {
          const num = Number.parseFloat(val);
          if (Number.isFinite(num) && num < minTime) {
            minTime = num;
          }
        }
      });

      // fallback if no valid time was found
      const rowTime = minTime !== Infinity ? minTime : i;

      return {
        __origIndex: i,
        __time: rowTime,
        ...r,
      };
    })
    .sort((a, b) => a.__time - b.__time);

  // Accumulated per-node counts:
  // For each row, find node with the minimum numeric value in that row among nodeKeys (ignore NaN / null)
  const accumulatedNodeData = [];
  const runningNodeCounts = {};
  nodeKeys.forEach((k) => (runningNodeCounts[k] = 0));

  rowsWithTime.forEach((row) => {
    // find min among node columns
    let minVal = Infinity;
    let minNode = null;
    nodeKeys.forEach((k) => {
      const raw = row[k];
      if (raw === null || raw === undefined || raw === "") return; // treat as missing
      const num = Number.parseFloat(raw);
      if (Number.isFinite(num) && num < minVal) {
        minVal = num;
        minNode = k;
      }
    });

    if (minNode !== null) {
      runningNodeCounts[minNode] += 1;
    }
    // push a snapshot copy
    const snapshot = { time: row.__time };
    nodeKeys.forEach((k) => {
      snapshot[k] = runningNodeCounts[k];
    });
    accumulatedNodeData.push(snapshot);
  });

  // Accumulated per-element counts:
  // Each row that has component base === element increments that element by 1
  const accumulatedElementData = [];
  const runningElementCounts = {};
  elementNames.forEach((ename) => (runningElementCounts[ename] = 0));

  rowsWithTime.forEach((row) => {
    const base = getBaseName(row.component);
    if (
      base &&
      Object.prototype.hasOwnProperty.call(runningElementCounts, base)
    ) {
      runningElementCounts[base] += 1;
    }
    const snapshot = { time: row.__time };
    elementNames.forEach((ename) => {
      snapshot[ename] = runningElementCounts[ename];
    });
    accumulatedElementData.push(snapshot);
  });

  // Formatter for large numbers (1K, 1M, etc.)
  const formatLarge = (num) => {
    if (num === null || num === undefined) return num;
    const n = Number(num);
    if (!Number.isFinite(n)) return num;
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1) + "M";
    if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return n;
  };

  // percent formatter for stacked percent chart (stackOffset="expand" -> values in 0..1)
  const percentFmt = (v) => `${Math.round(v * 100)}%`;

  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 6 }}>
      {/* Chart 1: Total per Element */}
      <Box sx={{ height: 450 }}>
        <Typography
          variant="h6"
          sx={{ color: "#fff", mb: 2, textAlign: "center" }}
        >
          Total Time per Element
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={groupedDataWithTotals}
            margin={{ top: 40, left: 50, right: 50, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="component" stroke="#fff" />
            <YAxis
              label={{
                value: "Accumulated Time",
                position: "top",
                offset: 20,
                dx: 40,
                fill: "#fff",
                style: { textAnchor: "middle" },
              }}
              stroke="#fff"
              domain={[0, "dataMax"]}
              tickFormatter={formatLarge}
            />
            <Tooltip
              contentStyle={{
                background: "#2c2c2c",
                border: "none",
                color: "#fff",
              }}
              formatter={(value) => [formatLarge(value), "Total"]}
            />
            <Legend wrapperStyle={{ color: "#fff" }} />
            <Bar dataKey="total" fill="#00e6ff" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 2: Node distribution */}
      <Box sx={{ height: 450 }}>
        <Typography
          variant="h6"
          sx={{ color: "#fff", mb: 2, mt: 5, textAlign: "center" }}
        >
          Node Time Distribution Across Elements
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={groupedData}
            margin={{ top: 40, left: 50, right: 50, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="component" stroke="#fff" />
            <YAxis
              label={{
                value: "Accumulated Time",
                position: "top",
                offset: 20,
                dx: 40,
                fill: "#fff",
                style: { textAnchor: "middle" },
              }}
              stroke="#fff"
              domain={[0, "dataMax"]}
              tickFormatter={formatLarge}
            />
            <Tooltip
              contentStyle={{
                background: "#2c2c2c",
                border: "none",
                color: "#fff",
              }}
              formatter={(value) => [formatLarge(value), "Time"]}
            />
            <Legend wrapperStyle={{ color: "#fff" }} />
            {nodeKeys.map((node, i) => (
              <Bar
                key={node}
                dataKey={node}
                fill={colors[i % colors.length]}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 3: Node trends */}
      <Box sx={{ height: 450 }}>
        <Typography
          variant="h6"
          sx={{ color: "#fff", mb: 2, mt: 5, textAlign: "center" }}
        >
          Node Trends
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={groupedData}
            margin={{ top: 40, left: 50, right: 50, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="component" stroke="#fff" />
            <YAxis
              label={{
                value: "Accumulated Time",
                position: "top",
                offset: 20,
                dx: 40,
                fill: "#fff",
                style: { textAnchor: "middle" },
              }}
              stroke="#fff"
              domain={[0, "dataMax"]}
              tickFormatter={formatLarge}
            />
            <Tooltip
              contentStyle={{
                background: "#2c2c2c",
                border: "none",
                color: "#fff",
              }}
              formatter={(v) => formatLarge(v)}
            />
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
      <Box sx={{ height: 450 }}>
        <Typography
          variant="h6"
          sx={{ color: "#fff", mb: 2, mt: 5, textAlign: "center" }}
        >
          Average Time per Node
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={avgPerNode}
            margin={{ top: 40, left: 50, right: 50, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="node" stroke="#fff" />
            <YAxis
              label={{
                value: "AVG Accumulated Time",
                position: "top",
                offset: 20,
                dx: 40,
                fill: "#fff",
                style: { textAnchor: "middle" },
              }}
              stroke="#fff"
              domain={[0, "dataMax"]}
              tickFormatter={formatLarge}
            />
            <Tooltip
              contentStyle={{
                background: "#2c2c2c",
                border: "none",
                color: "#fff",
              }}
              formatter={(v) => formatLarge(v)}
            />
            <Bar dataKey="avg" fill="#39ff14" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 5: Maximum per Node */}
      <Box sx={{ height: 450 }}>
        <Typography
          variant="h6"
          sx={{ color: "#fff", mb: 2, mt: 5, textAlign: "center" }}
        >
          Maximum Uptime per Node
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={maxPerNode}
            margin={{ top: 40, left: 50, right: 50, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="node" stroke="#fff" />
            <YAxis
              label={{
                value: "Accumulated Time",
                position: "top",
                offset: 20,
                dx: 40,
                fill: "#fff",
                style: { textAnchor: "middle" },
              }}
              stroke="#fff"
              domain={[0, "dataMax"]}
              tickFormatter={formatLarge}
            />
            <Tooltip
              contentStyle={{
                background: "#2c2c2c",
                border: "none",
                color: "#fff",
              }}
              formatter={(v) => formatLarge(v)}
            />
            <Bar dataKey="max" fill="#ff00ff" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 6: Element contribution breakdown (relative to total time) */}
      <Box sx={{ height: 450 }}>
        <Typography
          variant="h6"
          sx={{ color: "#fff", mb: 2, mt: 5, textAlign: "center" }}
        >
          Element Contribution (%) by Node
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={groupedData}
            margin={{ top: 40, left: 50, right: 50, bottom: 40 }}
            stackOffset="expand"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="component" stroke="#fff" />
            <YAxis stroke="#fff" tickFormatter={percentFmt} />
            <Tooltip
              contentStyle={{
                background: "#2c2c2c",
                border: "none",
                color: "#fff",
              }}
              formatter={(value, name) => [
                `${(value * 100).toFixed(1)}%`,
                name,
              ]}
            />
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

      {/* Chart 7: Accumulated production over time (per Node) */}
      <Box sx={{ height: 450 }}>
        <Typography
          variant="h6"
          sx={{ color: "#fff", mb: 2, mt: 5, textAlign: "center" }}
        >
          Accumulated Production Over Time (per Node)
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={accumulatedNodeData}
            margin={{ top: 40, left: 50, right: 50, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="time" stroke="#fff" />
            <YAxis
              label={{
                value: "Accumulated Production",
                position: "top",
                offset: 20,
                dx: 40,
                fill: "#fff",
                style: { textAnchor: "middle" },
              }}
              stroke="#fff"
              tickFormatter={formatLarge}
            />
            <Tooltip
              contentStyle={{
                background: "#2c2c2c",
                border: "none",
                color: "#fff",
              }}
              formatter={(v) => [formatLarge(v), "Count"]}
            />
            <Legend wrapperStyle={{ color: "#fff" }} />
            {nodeKeys.map((node, i) => (
              <Line
                key={node}
                type="monotone"
                dataKey={node}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart 8: Accumulated production over time (per Element) */}
      <Box sx={{ height: 450 }}>
        <Typography
          variant="h6"
          sx={{ color: "#fff", mb: 2, mt: 5, textAlign: "center" }}
        >
          Accumulated Production Over Time (per Element)
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={accumulatedElementData}
            margin={{ top: 40, left: 50, right: 50, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="time" stroke="#fff" />
            <YAxis
              label={{
                value: "Accumulated Production",
                position: "top",
                offset: 20,
                dx: 40,
                fill: "#fff",
                style: { textAnchor: "middle" },
              }}
              stroke="#fff"
              tickFormatter={formatLarge}
            />
            <Tooltip
              contentStyle={{
                background: "#2c2c2c",
                border: "none",
                color: "#fff",
              }}
              formatter={(v) => [formatLarge(v), "Count"]}
            />
            <Legend wrapperStyle={{ color: "#fff" }} />
            {elementNames.map((el, i) => (
              <Line
                key={el}
                type="monotone"
                dataKey={el}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
