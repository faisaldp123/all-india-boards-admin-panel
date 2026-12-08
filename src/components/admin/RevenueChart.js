"use client";

import {
  Box,
  Typography,
} from "@mui/material";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

export default function RevenueChart({ data = [] }) {
  if (!data.length) {
    return (
      <Box
        sx={{
          display: "grid",
          height: "100%",
          placeItems: "center",
          color: "text.secondary",
        }}
      >
        <Typography variant="body2">No monthly revenue data available.</Typography>
      </Box>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
        <YAxis
          width={56}
          tick={{ fontSize: 11 }}
          tickFormatter={(value) =>
            value >= 1000 ? `₹${Math.round(value / 1000)}k` : `₹${value}`
          }
        />
        <Tooltip formatter={(value) => [formatCurrency(value), "Revenue"]} />
        <Line
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke="#1976d2"
          strokeWidth={3}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
