"use client";

import NextLink from "next/link";
import {
  Alert,
  Box,
  Link,
  Paper,
  Typography,
} from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function LowStock({
  products = [],
  error = "",
  unavailable = false,
}) {
  const chartProducts = products
    .map((product) => ({
      ...product,
      name: product.name || "Unnamed product",
      stock: Math.max(0, Number(product.stock) || 0),
    }))
    .sort((first, second) => first.stock - second.stock)
    .slice(0, 5);

  return (
    <Paper
      sx={{
        p: { xs: 2, sm: 3 },
        height: "100%",
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1,
          mb: 1,
        }}
      >
        <Box>
          <Typography variant="h6">Low stock products</Typography>
          <Typography variant="body2" color="text.secondary">
            Stock remaining for products below 5 units
          </Typography>
        </Box>
        <Link component={NextLink} href="/admin/products" underline="hover">
          View products
        </Link>
      </Box>

      {error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          Low-stock inventory could not be loaded.
        </Alert>
      ) : unavailable ? (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Low-stock data is missing from the dashboard API. Update the backend
          to provide it.
        </Alert>
      ) : chartProducts.length ? (
        <Box sx={{ width: "100%", height: 250, mt: 2 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartProducts}
              layout="vertical"
              margin={{ top: 4, right: 12, bottom: 4, left: 0 }}
            >
              <CartesianGrid
                stroke="#e5e7eb"
                strokeDasharray="4 5"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, 4]}
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={112}
                tick={{ fontSize: 11, fill: "#475569" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(name) =>
                  name.length > 18 ? `${name.slice(0, 16)}…` : name
                }
              />
              <Tooltip
                formatter={(value) => [`${value} units`, "In stock"]}
                contentStyle={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.1)",
                }}
              />
              <Bar
                dataKey="stock"
                name="In stock"
                radius={[0, 6, 6, 0]}
                maxBarSize={24}
              >
                {chartProducts.map((product, index) => (
                  <Cell
                    key={product._id || `${product.name}-${index}`}
                    fill={product.stock <= 2 ? "#e11d48" : "#f59e0b"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      ) : (
        <Typography color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
          All inventory levels look healthy.
        </Typography>
      )}
      {!error &&
        !unavailable &&
        products.length > chartProducts.length && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Showing the 5 lowest-stock products of {products.length}.
          </Typography>
        )}
    </Paper>
  );
}
