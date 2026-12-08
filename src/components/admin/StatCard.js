"use client";

import { Paper, Typography, Box } from "@mui/material";
import Link from "next/link";

export default function StatCard({ title, value, icon, color, href }) {
  return (
    <Paper
      component={Link}
      href={href}
      aria-label={`View ${title.toLowerCase()}`}
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
        height: "100%",
        minWidth: 0,
        color: "inherit",
        textDecoration: "none",
        cursor: "pointer",
        transition: "0.2s",
        borderRadius: "10px",
        borderColor: "divider",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
        },
        "&:focus-visible": {
          outline: "3px solid",
          outlineColor: "primary.main",
          outlineOffset: 2
        },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 600, mb: 0.5, textTransform: "uppercase", fontSize: "0.72rem", letterSpacing: "0.05em" }}>
          {title}
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 700, overflowWrap: "anywhere" }}>
          {value}
        </Typography>
      </Box>

      <Box 
        sx={{ 
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 48,
          height: 48,
          borderRadius: "50%",
          bgcolor: `${color}15`,
          color: color,
          "& svg": {
            fontSize: 24
          }
        }}
      >
        {icon}
      </Box>
    </Paper>
  );
}