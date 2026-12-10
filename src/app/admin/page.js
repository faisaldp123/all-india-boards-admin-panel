"use client";

import { useEffect, useState } from "react";
import API from "@/lib/api";
import useAdminAuth from "@/hooks/useAdminAuth";

import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import InventoryIcon from "@mui/icons-material/Inventory";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PaymentsIcon from "@mui/icons-material/Payments";

import StatCard from "@/components/admin/StatCard";
import RevenueChart from "@/components/admin/RevenueChart";
import OrdersChart from "@/components/admin/OrdersChart";
import RecentOrders from "@/components/admin/RecentOrders";
import LowStock from "@/components/admin/LowStock";
import PageHeader from "@/components/admin/PageHeader";

const monthLabel = (value) => {
  const month = Number(value);
  if (Number.isInteger(month) && month >= 1 && month <= 12) {
    return new Date(2000, month - 1).toLocaleString("en", { month: "short" });
  }
  return String(value || "Unknown");
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [ordersError, setOrdersError] = useState("");

  useAdminAuth();

  useEffect(() => {
    const fetchData = async () => {
      const [statsResult, ordersResult] = await Promise.allSettled([
        API.get("/admin/dashboard"),
        API.get("/orders"),
      ]);

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value.data);
      } else {
        console.error("DASHBOARD STATS ERROR:", statsResult.reason);
        setStatsError("Dashboard statistics could not be loaded.");
      }

      if (ordersResult.status === "fulfilled") {
        if (Array.isArray(ordersResult.value.data)) {
          setOrders(ordersResult.value.data.slice(0, 5));
        } else {
          setOrdersError("Orders response was not in the expected format.");
        }
      } else {
        console.error("RECENT ORDERS ERROR:", ordersResult.reason);
        setOrdersError("Recent orders could not be loaded.");
      }

      setLoading(false);
    };

    void fetchData();
  }, []);

  if (loading) {
    return (
      <Box
        role="status"
        aria-label="Loading dashboard"
        sx={{ display: "grid", minHeight: 240, placeItems: "center" }}
      >
        <CircularProgress />
      </Box>
    );
  }

  const monthlyRevenue = Array.isArray(stats?.monthlyRevenue)
    ? stats.monthlyRevenue.map((item) => ({
        ...item,
        month: monthLabel(item.month ?? item._id),
        revenue: Number(item.revenue) || 0,
      }))
    : [];
  const monthlyOrders = Array.isArray(stats?.monthlyOrders)
    ? stats.monthlyOrders.map((item) => ({
        ...item,
        month: monthLabel(item.month ?? item._id),
        orders: Number(item.orders ?? item.count) || 0,
      }))
    : [];
  const orderStatusStats = Array.isArray(stats?.orderStatusStats)
    ? stats.orderStatusStats
    : [];

  return (
    <Box sx={{ minWidth: 0 }}>
      <PageHeader
        title="Dashboard"
        description="A quick view of your store performance and operations."
      />

      {statsError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {statsError}
        </Alert>
      )}

      <Grid container spacing={{ xs: 2, sm: 3 }} alignItems="stretch">
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Users"
            value={statsError ? "—" : stats?.totalUsers ?? 0}
            icon={<PeopleIcon />}
            color="#1976d2"
            href="/admin/users"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Orders"
            value={statsError ? "—" : stats?.totalOrders ?? 0}
            icon={<ShoppingCartIcon />}
            color="#4caf50"
            href="/admin/orders"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Products"
            value={statsError ? "—" : stats?.totalProducts ?? 0}
            icon={<InventoryIcon />}
            color="#ff9800"
            href="/admin/products"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Revenue"
            value={statsError ? "—" : formatCurrency(stats?.totalRevenue)}
            icon={<PaymentsIcon />}
            color="#9c27b0"
            href="/admin/orders"
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }} sx={{ minWidth: 0 }}>
          <Paper
            sx={{
              p: { xs: 2, sm: 3 },
              height: "100%",
              minWidth: 0,
            }}
          >
            <Typography variant="h6" sx={{ mb: 0.5 }}>
              Monthly Revenue
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Revenue from paid orders by month
            </Typography>
            <Box sx={{ height: { xs: 230, sm: 280 }, minWidth: 0 }}>
              <RevenueChart
                data={monthlyRevenue}
                error={statsError}
                unavailable={
                  !statsError && !Array.isArray(stats?.monthlyRevenue)
                }
              />
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }} sx={{ minWidth: 0 }}>
          <Paper
            sx={{
              p: { xs: 2, sm: 3 },
              height: "100%",
              minWidth: 0,
            }}
          >
            <Typography variant="h6" sx={{ mb: 0.5 }}>
              Monthly Orders
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Orders received each month
            </Typography>
            <Box sx={{ height: { xs: 230, sm: 280 }, minWidth: 0 }}>
              <OrdersChart data={monthlyOrders} />
            </Box>
          </Paper>
        </Grid>

        <Grid size={12}>
          <Paper sx={{ p: { xs: 2, sm: 3 }, minWidth: 0 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Order Status Overview
            </Typography>
            {orderStatusStats.length ? (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(auto-fit, minmax(150px, 1fr))",
                  },
                  gap: 1.5,
                }}
              >
                {orderStatusStats.map((item, index) => (
                  <Box
                    key={item._id || `status-${index}`}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      minWidth: 0,
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ overflowWrap: "anywhere", textTransform: "capitalize" }}
                    >
                      {item._id || "Unknown"}
                    </Typography>
                    <Typography variant="subtitle1" sx={{ flexShrink: 0, fontWeight: 700 }}>
                      {Number(item.count) || 0}
                    </Typography>
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography color="text.secondary">
                {statsError ? "Order statuses are unavailable." : "No order statuses found."}
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }} sx={{ minWidth: 0 }}>
          <RecentOrders orders={orders} error={ordersError} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }} sx={{ minWidth: 0 }}>
          <LowStock
            products={
              Array.isArray(stats?.lowStockProducts)
                ? stats.lowStockProducts
                : []
            }
            error={statsError}
            unavailable={
              !statsError && !Array.isArray(stats?.lowStockProducts)
            }
          />
        </Grid>
      </Grid>
    </Box>
  );
}
