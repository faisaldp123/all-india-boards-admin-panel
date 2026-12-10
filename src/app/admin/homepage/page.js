"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
import { Delete, Edit } from "@mui/icons-material";
import API from "@/lib/api";
import PageHeader from "@/components/admin/PageHeader";

const blank = { title: "", subtitle: "", image: "", href: "/shop-with-sidebar" };
const emptyContent = {
  heroSlides: [],
  promoCards: [],
  testimonials: [],
  countdown: {},
};

function Cards({ title, items, onAdd, onEdit, onDelete }) {
  return (
    <Paper sx={{ p: { xs: 1.5, sm: 2 }, mt: 3, minWidth: 0 }}>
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
        <Typography variant="h6">{title}</Typography>
        <Button onClick={onAdd}>Add</Button>
      </Box>
      <TableContainer sx={{ width: "100%", overflowX: "auto" }}>
        <Table size="small" sx={{ minWidth: 560 }}>
          <TableHead>
            <TableRow>
              <TableCell>Preview</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Link</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item._id || index}>
                <TableCell>
                  {item.image && (
                    <img
                      src={item.image}
                      alt=""
                      width="70"
                      height="42"
                      style={{ objectFit: "cover" }}
                    />
                  )}
                </TableCell>
                <TableCell>{item.title}</TableCell>
                <TableCell sx={{ overflowWrap: "anywhere" }}>{item.href}</TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                  <IconButton
                    aria-label={`Edit ${item.title}`}
                    onClick={() => onEdit(index)}
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    aria-label={`Delete ${item.title}`}
                    color="error"
                    onClick={() => onDelete(index)}
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

export default function HomepagePage() {
  const [content, setContent] = useState(emptyContent);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    API.get("/home-content")
      .then(({ data }) => {
        if (active) {
          setContent({
            ...emptyContent,
            ...data,
            heroSlides: data.heroSlides || [],
            promoCards: data.promoCards || [],
          });
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Could not load homepage content"
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  const closeDialog = () => {
    setEditing(null);
    setImageFile(null);
    setError("");
  };

  const open = (type, index = null) => {
    setForm(index === null ? { ...blank } : { ...content[type][index] });
    setImageFile(null);
    setError("");
    setEditing({ type, index });
  };

  const uploadImage = async () => {
    if (!imageFile) return form.image;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !preset) {
      throw new Error("Cloudinary upload settings are missing");
    }

    const data = new FormData();
    data.append("file", imageFile);
    data.append("upload_preset", preset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: data }
    );
    const result = await response.json();

    if (!response.ok || !result.secure_url) {
      throw new Error(result.error?.message || "Image upload failed");
    }

    return result.secure_url;
  };

  const save = async () => {
    if (!editing) return;

    try {
      setSaving(true);
      setError("");

      const image = await uploadImage();
      const card = { ...form, image };
      const next = {
        ...content,
        [editing.type]:
          editing.index === null
            ? [...content[editing.type], card]
            : content[editing.type].map((item, index) =>
                index === editing.index ? card : item
              ),
      };

      await API.put("/home-content", next);
      setContent(next);
      closeDialog();
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Could not save content"
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (type, index) => {
    const next = {
      ...content,
      [type]: content[type].filter((_, itemIndex) => itemIndex !== index),
    };

    try {
      setError("");
      await API.put("/home-content", next);
      setContent(next);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Could not delete content"
      );
    }
  };

  return (
    <Box>
      <PageHeader
        title="Homepage content"
        description="Manage the hero banners and promotional sections of your storefront."
      />
      {error && !editing && <Alert severity="error">{error}</Alert>}
      <Cards
        title="Main banners / hero carousel"
        items={content.heroSlides}
        onAdd={() => open("heroSlides")}
        onEdit={(index) => open("heroSlides", index)}
        onDelete={(index) => remove("heroSlides", index)}
      />
      <Cards
        title="Promo cards after New Arrivals"
        items={content.promoCards}
        onAdd={() => open("promoCards")}
        onEdit={(index) => open("promoCards", index)}
        onDelete={(index) => remove("promoCards", index)}
      />

      <Dialog
        open={Boolean(editing)}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editing?.index === null ? "Add" : "Edit"} content card
        </DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "20px !important" }}>
          <TextField
            label="Title"
            value={form.title}
            onChange={(event) =>
              setForm({ ...form, title: event.target.value })
            }
            fullWidth
          />
          <TextField
            label="Subtitle"
            value={form.subtitle}
            onChange={(event) =>
              setForm({ ...form, subtitle: event.target.value })
            }
            fullWidth
          />
          <Box>
            <Button component="label" variant="outlined">
              {imageFile ? "Choose a different image" : "Choose image"}
              <input
                hidden
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const selectedFile = event.target.files?.[0] || null;
                  if (selectedFile && !selectedFile.type.startsWith("image/")) {
                    setError("Choose a valid image file");
                    event.target.value = "";
                    return;
                  }
                  setError("");
                  setImageFile(selectedFile);
                }}
              />
            </Button>
            {imageFile && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                {imageFile.name}
              </Typography>
            )}
            {(imagePreview || form.image) && (
              <Box
                component="img"
                src={imagePreview || form.image}
                alt="Content image preview"
                sx={{
                  display: "block",
                  mt: 2,
                  width: 140,
                  height: 90,
                  borderRadius: 1,
                  objectFit: "cover",
                }}
              />
            )}
          </Box>
          <TextField
            label="Link path"
            value={form.href}
            onChange={(event) => setForm({ ...form, href: event.target.value })}
            fullWidth
          />
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} disabled={saving}>
            Cancel
          </Button>
          <Button variant="contained" onClick={save} disabled={saving}>
            {saving ? "Uploading and saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
