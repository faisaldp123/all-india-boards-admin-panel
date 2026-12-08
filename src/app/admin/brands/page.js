"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import API from "@/lib/api";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PageHeader from "@/components/admin/PageHeader";

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const fetchBrands = async () => {
    try {
      setBrands((await API.get("/brands")).data);
    } catch {
      setError("Could not load brands");
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) router.replace("/");
  }, [router]);

  useEffect(() => {
    fetchBrands();
  }, []);

  const close = () => {
    setOpen(false);
    setEditingId(null);
    setName("");
    setError("");
  };

  const save = async () => {
    if (!name.trim()) {
      setError("Brand name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const payload = { name: name.trim() };
      if (editingId) {
        await API.put(`/brands/${editingId}`, payload);
      } else {
        await API.post("/brands", payload);
      }
      close();
      await fetchBrands();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Could not save brand");
    } finally {
      setLoading(false);
    }
  };

  const edit = (brand) => {
    setEditingId(brand._id);
    setName(brand.name || "");
    setError("");
    setOpen(true);
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this brand?")) return;
    try {
      await API.delete(`/brands/${id}`);
      await fetchBrands();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Could not delete brand");
    }
  };

  return (
    <Box>
      <PageHeader
        title="Brands"
        description="Manage the brands available for products and storefront filters."
        action={<Button fullWidth startIcon={<AddIcon />} variant="contained" onClick={() => setOpen(true)}>Add brand</Button>}
      />
      <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
        <DialogTitle>{editingId ? "Update Brand" : "Add Brand"}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Brand Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            sx={{ mt: 2 }}
          />
          {error && <Typography color="error" sx={{ mt: 1 }}>{error}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={loading}>
            {loading ? <CircularProgress size={20} /> : editingId ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
      {error && !open && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Brand Name</TableCell>
                <TableCell>Slug</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {brands.length ? brands.map((brand) => (
                <TableRow key={brand._id}>
                  <TableCell>{brand.name}</TableCell>
                  <TableCell>{brand.slug || "-"}</TableCell>
                  <TableCell>
                    <Button onClick={() => edit(brand)}>Edit</Button>
                    <Button color="error" onClick={() => remove(brand._id)}>Delete</Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={3} align="center">No brands found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
