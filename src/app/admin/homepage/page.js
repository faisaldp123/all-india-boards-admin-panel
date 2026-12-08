"use client";

import { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { Delete, Edit } from "@mui/icons-material";
import API from "@/lib/api";
import PageHeader from "@/components/admin/PageHeader";

const blank = { title: "", subtitle: "", image: "", href: "/shop-with-sidebar" };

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
                  <IconButton aria-label={`Edit ${item.title}`} onClick={() => onEdit(index)}>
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
  const [content, setContent] = useState({ heroSlides: [], promoCards: [], testimonials: [], countdown: {} });
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  useEffect(() => { API.get("/home-content").then(({ data }) => setContent(data)).catch(console.error); }, []);
  const save = async () => { const next = { ...content, [editing.type]: editing.index === null ? [...content[editing.type], form] : content[editing.type].map((x, i) => i === editing.index ? form : x) }; await API.put("/home-content", next); setContent(next); setEditing(null); };
  const remove = async (type, index) => { const next = { ...content, [type]: content[type].filter((_, i) => i !== index) }; await API.put("/home-content", next); setContent(next); };
  const open = (type, index = null) => { setForm(index === null ? blank : content[type][index]); setEditing({ type, index }); };
  return <Box><PageHeader title="Homepage content" description="Manage the hero banners and promotional sections of your storefront." /><Cards title="Main banners / hero carousel" items={content.heroSlides} onAdd={() => open("heroSlides")} onEdit={(i) => open("heroSlides", i)} onDelete={(i) => remove("heroSlides", i)} /><Cards title="Promo cards after New Arrivals" items={content.promoCards} onAdd={() => open("promoCards")} onEdit={(i) => open("promoCards", i)} onDelete={(i) => remove("promoCards", i)} /><Dialog open={Boolean(editing)} onClose={() => setEditing(null)} fullWidth maxWidth="sm"><DialogTitle>{editing?.index === null ? "Add" : "Edit"} content card</DialogTitle><DialogContent sx={{ display: "grid", gap: 2, pt: "20px !important" }}>{[["title", "Title"], ["subtitle", "Subtitle"], ["image", "Image URL"], ["href", "Link path"]].map(([key, label]) => <TextField key={key} label={label} value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} fullWidth />)}</DialogContent><DialogActions><Button onClick={() => setEditing(null)}>Cancel</Button><Button variant="contained" onClick={save}>Save</Button></DialogActions></Dialog></Box>;
}
