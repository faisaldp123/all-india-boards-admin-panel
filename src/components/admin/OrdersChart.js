"use client";

import { Box, Typography } from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function OrdersChart({ data = [] }) {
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
        <Typography variant="body2">No monthly order data available.</Typography>
      </Box>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} width={36} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(value) => [Number(value) || 0, "Orders"]} />
        <Bar dataKey="orders" name="Orders" fill="#4caf50" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
