"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AddIcon from "@mui/icons-material/Add";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import API from "@/lib/api";
import PageHeader from "@/components/admin/PageHeader";

const getLocalDateTime = (date) => {
  const localDate = new Date(date);
  localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
  return localDate.toISOString().slice(0, 16);
};

const createEmptyForm = () => {
  const now = new Date();
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  return {
    title: "",
    occasion: "",
    description: "",
    mode: "coupon",
    code: "",
    discountType: "percentage",
    value: "",
    scope: "all",
    productIds: [],
    categoryIds: [],
    brands: [],
    startsAt: getLocalDateTime(now),
    endsAt: getLocalDateTime(nextWeek),
    isActive: true,
  };
};

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
};

const getTargetLabel = (promotion) => {
  switch (promotion.scope) {
    case "products":
      return `${promotion.productIds?.length || 0} selected products`;
    case "categories":
      return `${promotion.categoryIds?.length || 0} selected categories`;
    case "brands":
      return promotion.brands?.join(", ") || "Selected brands";
    default:
      return "All products";
  }
};

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [options, setOptions] = useState({
    products: [],
    categories: [],
    brands: [],
  });
  const [form, setForm] = useState(createEmptyForm);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const loadData = async () => {
    try {
      const [promotionResponse, optionsResponse] = await Promise.all([
        API.get("/promotions"),
        API.get("/promotions/options"),
      ]);
      setPromotions(promotionResponse.data);
      setOptions(optionsResponse.data);
      setError("");
    } catch (loadError) {
      setError(
        loadError.response?.data?.message ||
          loadError.message ||
          "Could not load promotions"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      router.replace("/");
      return;
    }
    void loadData();
  }, [router]);

  const closeDialog = () => {
    setOpen(false);
    setEditingId(null);
    setForm(createEmptyForm());
    setError("");
  };

  const openNewPromotion = () => {
    setForm(createEmptyForm());
    setEditingId(null);
    setError("");
    setOpen(true);
  };

  const editPromotion = (promotion) => {
    setForm({
      title: promotion.title || "",
      occasion: promotion.occasion || "",
      description: promotion.description || "",
      mode: promotion.mode || "coupon",
      code: promotion.code || "",
      discountType: promotion.discountType || "percentage",
      value: String(promotion.value ?? ""),
      scope: promotion.scope || "all",
      productIds: (promotion.productIds || []).map((id) =>
        String(id._id || id)
      ),
      categoryIds: (promotion.categoryIds || []).map((id) =>
        String(id._id || id)
      ),
      brands: promotion.brands || [],
      startsAt: getLocalDateTime(promotion.startsAt),
      endsAt: getLocalDateTime(promotion.endsAt),
      isActive: Boolean(promotion.isActive),
    });
    setEditingId(promotion._id);
    setError("");
    setOpen(true);
  };

  const savePromotion = async () => {
    if (!form.title.trim()) {
      setError("Promotion title is required");
      return;
    }
    if (form.mode === "coupon" && !form.code.trim()) {
      setError("Enter a coupon code");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const payload = {
        ...form,
        value: Number(form.value),
        code: form.mode === "coupon" ? form.code.trim().toUpperCase() : "",
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
      };
      if (editingId) {
        await API.put(`/promotions/${editingId}`, payload);
      } else {
        await API.post("/promotions", payload);
      }
      closeDialog();
      await loadData();
    } catch (saveError) {
      setError(
        saveError.response?.data?.message ||
          saveError.message ||
          "Could not save promotion"
      );
    } finally {
      setSaving(false);
    }
  };

  const deletePromotion = async (promotion) => {
    if (!window.confirm(`Delete "${promotion.title}"?`)) return;
    try {
      setError("");
      await API.delete(`/promotions/${promotion._id}`);
      await loadData();
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message ||
          deleteError.message ||
          "Could not delete promotion"
      );
    }
  };

  const updateForm = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value });
  };

  return (
    <Box>
      <PageHeader
        title="Offers & coupons"
        description="Create timed promotions for products, categories, brands, or your whole store."
        action={
          <Button
            fullWidth
            startIcon={<AddIcon />}
            variant="contained"
            onClick={openNewPromotion}
          >
            Create promotion
          </Button>
        }
      />

      {error && !open && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper>
        {loading ? (
          <Box sx={{ display: "grid", minHeight: 180, placeItems: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Promotion</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Discount</TableCell>
                  <TableCell>Applies to</TableCell>
                  <TableCell>Valid period</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {promotions.length ? (
                  promotions.map((promotion) => (
                    <TableRow key={promotion._id}>
                      <TableCell>
                        <Typography fontWeight={600}>{promotion.title}</Typography>
                        {promotion.occasion && (
                          <Typography variant="caption" color="text.secondary">
                            {promotion.occasion}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {promotion.mode === "coupon"
                          ? `Code: ${promotion.code}`
                          : "Automatic offer"}
                      </TableCell>
                      <TableCell>
                        {promotion.discountType === "percentage"
                          ? `${promotion.value}%`
                          : `₹${promotion.value}`}
                      </TableCell>
                      <TableCell>{getTargetLabel(promotion)}</TableCell>
                      <TableCell>
                        {formatDate(promotion.startsAt)}
                        <br />
                        {formatDate(promotion.endsAt)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={promotion.isActive ? "Active" : "Paused"}
                          color={promotion.isActive ? "success" : "default"}
                        />
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        <Button onClick={() => editPromotion(promotion)}>
                          Edit
                        </Button>
                        <Button
                          color="error"
                          onClick={() => deletePromotion(promotion)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No promotions created yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Dialog
        open={open}
        onClose={saving ? undefined : closeDialog}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          {editingId ? "Edit promotion" : "Create promotion"}
        </DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
              pt: 2,
            }}
          >
            <TextField
              label="Promotion title"
              value={form.title}
              onChange={updateForm("title")}
              required
              fullWidth
            />
            <TextField
              label="Occasion (e.g. Diwali)"
              value={form.occasion}
              onChange={updateForm("occasion")}
              fullWidth
            />
            <TextField
              label="Description"
              value={form.description}
              onChange={updateForm("description")}
              multiline
              minRows={2}
              fullWidth
              sx={{ gridColumn: { sm: "1 / -1" } }}
            />
            <TextField
              select
              label="Offer type"
              value={form.mode}
              onChange={updateForm("mode")}
              fullWidth
            >
              <MenuItem value="coupon">Coupon code</MenuItem>
              <MenuItem value="automatic">Automatic offer</MenuItem>
            </TextField>
            {form.mode === "coupon" && (
              <TextField
                label="Coupon code"
                value={form.code}
                onChange={updateForm("code")}
                inputProps={{ style: { textTransform: "uppercase" } }}
                required
                fullWidth
              />
            )}
            <TextField
              select
              label="Discount type"
              value={form.discountType}
              onChange={updateForm("discountType")}
              fullWidth
            >
              <MenuItem value="percentage">Percentage</MenuItem>
              <MenuItem value="fixed">Fixed amount (₹)</MenuItem>
            </TextField>
            <TextField
              label={
                form.discountType === "percentage"
                  ? "Discount percentage"
                  : "Discount amount (₹)"
              }
              type="number"
              value={form.value}
              onChange={updateForm("value")}
              inputProps={{
                min: 0.01,
                max: form.discountType === "percentage" ? 100 : undefined,
                step: form.discountType === "percentage" ? 1 : 0.01,
              }}
              required
              fullWidth
            />
            <TextField
              select
              label="Applies to"
              value={form.scope}
              onChange={updateForm("scope")}
              fullWidth
            >
              <MenuItem value="all">All products</MenuItem>
              <MenuItem value="products">Selected products / boards</MenuItem>
              <MenuItem value="categories">Selected categories</MenuItem>
              <MenuItem value="brands">Selected brands</MenuItem>
            </TextField>
            {form.scope === "products" && (
              <TextField
                select
                label="Products"
                value={form.productIds}
                onChange={updateForm("productIds")}
                SelectProps={{ multiple: true }}
                fullWidth
              >
                {options.products.map((product) => (
                  <MenuItem key={product._id} value={product._id}>
                    {product.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
            {form.scope === "categories" && (
              <TextField
                select
                label="Categories"
                value={form.categoryIds}
                onChange={updateForm("categoryIds")}
                SelectProps={{ multiple: true }}
                fullWidth
              >
                {options.categories.map((category) => (
                  <MenuItem key={category._id} value={category._id}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
            {form.scope === "brands" && (
              <TextField
                select
                label="Brands"
                value={form.brands}
                onChange={updateForm("brands")}
                SelectProps={{ multiple: true }}
                fullWidth
              >
                {options.brands.map((brand) => (
                  <MenuItem key={brand._id} value={brand.name}>
                    {brand.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
            <TextField
              label="Starts at"
              type="datetime-local"
              value={form.startsAt}
              onChange={updateForm("startsAt")}
              InputLabelProps={{ shrink: true }}
              required
              fullWidth
            />
            <TextField
              label="Ends at"
              type="datetime-local"
              value={form.endsAt}
              onChange={updateForm("endsAt")}
              InputLabelProps={{ shrink: true }}
              required
              fullWidth
            />
            <FormControlLabel
              control={
                <Switch
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm({ ...form, isActive: event.target.checked })
                  }
                />
              }
              label="Promotion enabled"
              sx={{ gridColumn: { sm: "1 / -1" } }}
            />
          </Box>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={savePromotion}
            disabled={saving}
          >
            {saving ? "Saving..." : editingId ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
