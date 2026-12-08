"use client";

import NextLink from "next/link";
import {
  Alert,
  Box,
  Chip,
  Link,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";

export default function LowStock({ products = [], error = "" }) {
  const visibleProducts = products.slice(0, 5);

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
            Items that may need replenishment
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
      ) : visibleProducts.length ? (
        <>
          <List disablePadding>
            {visibleProducts.map((product) => {
              const stock = Number(product.stock) || 0;
              return (
                <ListItem
                  key={product._id}
                  disableGutters
                  sx={{
                    gap: 1.5,
                    py: 1.25,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <ListItemText
                    primary={product.name || "Unnamed product"}
                    secondary={`Stock: ${stock}`}
                    sx={{ minWidth: 0, my: 0 }}
                    primaryTypographyProps={{
                      fontWeight: 600,
                      overflowWrap: "anywhere",
                    }}
                  />
                  <Chip
                    label={stock <= 0 ? "Out of stock" : `${stock} left`}
                    size="small"
                    color="warning"
                    sx={{ flexShrink: 0 }}
                  />
                </ListItem>
              );
            })}
          </List>
          {products.length > visibleProducts.length && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Showing {visibleProducts.length} of {products.length} products.
            </Typography>
          )}
        </>
      ) : (
        <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
          All inventory levels look healthy.
        </Typography>
      )}
    </Paper>
  );
}
