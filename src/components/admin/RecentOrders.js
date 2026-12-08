"use client";

import NextLink from "next/link";
import {
  Alert,
  Box,
  Chip,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

export default function RecentOrders({ orders = [], error = "" }) {
  return (
    <Paper
      sx={{
        p: { xs: 2, sm: 3 },
        height: "100%",
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1,
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="h6">Recent orders</Typography>
          <Typography variant="body2" color="text.secondary">
            Latest customer purchases
          </Typography>
        </Box>
        <Link component={NextLink} href="/admin/orders" underline="hover">
          View all
        </Link>
      </Box>

      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : orders.length ? (
        <TableContainer sx={{ width: "100%", overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 600 }}>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order, index) => {
                const id = order._id || `recent-${index}`;
                const status = order.orderStatus || "Pending";
                return (
                  <TableRow key={id} hover>
                    <TableCell sx={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                      #{order._id ? order._id.slice(-6).toUpperCase() : "—"}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell
                      sx={{
                        maxWidth: 180,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {order.userId?.name || order.userId?.email || "Customer"}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      {formatCurrency(order.totalPrice)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={status}
                        size="small"
                        variant="outlined"
                        sx={{ textTransform: "capitalize" }}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
          No orders have been placed yet.
        </Typography>
      )}
    </Paper>
  );
}
