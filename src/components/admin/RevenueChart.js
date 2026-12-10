"use client";

import { Box, Typography } from "@mui/material";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function RevenueChart({
  data = [],
  error = "",
  unavailable = false,
}) {
  if (error || unavailable) {
    return (
      <Box
        role="status"
        sx={{
          display: "grid",
          height: "100%",
          placeItems: "center",
          color: "text.secondary",
          textAlign: "center",
        }}
      >
        <Typography variant="body2">
          {error
            ? "Revenue statistics could not be loaded."
            : "Monthly revenue data is missing from the dashboard API. Update the backend to provide it."}
        </Typography>
      </Box>
    );
  }

  if (!data.length) {
    return (
      <Box
        sx={{
          display: "grid",
          height: "100%",
          placeItems: "center",
          color: "text.secondary",
          textAlign: "center",
        }}
      >
        <Typography variant="body2">
          No paid revenue data available yet.
        </Typography>
      </Box>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 12, bottom: 4, left: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid
          stroke="#e5e7eb"
          strokeDasharray="4 5"
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 12, fill: "#64748b" }}
          tickLine={false}
          axisLine={false}
          tickMargin={10}
        />
        <YAxis
          width={58}
          tick={{ fontSize: 11, fill: "#64748b" }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) =>
            value >= 1000 ? `₹${(value / 1000).toFixed(0)}k` : `₹${value}`
          }
        />
        <Tooltip
          formatter={(value) => [formatCurrency(value), "Revenue"]}
          contentStyle={{
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.1)",
          }}
          labelStyle={{ color: "#334155", fontWeight: 600 }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke="#4f46e5"
          strokeWidth={3}
          fill="url(#revenueFill)"
          activeDot={{ r: 5, strokeWidth: 0, fill: "#4338ca" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
