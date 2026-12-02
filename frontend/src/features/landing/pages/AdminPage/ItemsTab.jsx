import { useMemo, useState } from "react";
import {
  Box, Button, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { AddRounded, DeleteOutlineRounded, EditOutlined } from "@mui/icons-material";
import { useCatalog } from "../../catalog/useCatalog";
import { TYPE_META } from "../../data/typeMeta";
import { ConfirmDialog } from "../../ui/ConfirmDialog";
import { fieldSx, panelSx, primaryBtnSx } from "../../ui/fieldSx";
import { ItemFormDialog } from "../../ui/ItemForm";
import { tableSx } from "../../ui/tableSx";

export const ItemsTab = ({ notify, onChange }) => {
  const { items, addItem, updateItem, removeItem } = useCatalog();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState(10);
  const [form, setForm] = useState({ open: false, item: null });
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s
      ? items.filter((i) => i.title.toLowerCase().includes(s) || (i.tag || "").toLowerCase().includes(s) || i.type.toLowerCase().includes(s))
      : items;
  }, [items, q]);

  const maxPage = Math.max(0, Math.ceil(filtered.length / rows) - 1);
  const current = Math.min(page, maxPage);
  const slice = filtered.slice(current * rows, current * rows + rows);

  const save = async (data) => {
    const editing = form.item;
    const r = editing ? await updateItem(editing.id, data) : await addItem(data);
    if (r.ok) {
      notify(editing ? "Recurso actualizado." : "Recurso añadido.");
      if (editing) setForm({ open: false, item: null });
      onChange();
    }
    return r;
  };

  const confirmDelete = async () => {
    setDeleting(true);
    const r = await removeItem(toDelete.id);
    setDeleting(false);
    notify(r.ok ? "Recurso eliminado." : r.error, r.ok ? "success" : "error");
    setToDelete(null);
    if (r.ok) onChange();
  };

  return (
    <Box>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField size="small" fullWidth placeholder="Buscar por nombre, categoría o tipo…" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} sx={fieldSx} />
        <Button onClick={() => setForm({ open: true, item: null })} startIcon={<AddRounded />} variant="contained" disableElevation sx={{ ...primaryBtnSx, whiteSpace: "nowrap", px: 3 }}>
          Nuevo recurso
        </Button>
      </Stack>

      <Box sx={{ ...panelSx, overflow: "hidden" }}>
        <TableContainer>
          <Table size="small" sx={tableSx}>
            <TableHead>
              <TableRow>
                <TableCell>TIPO</TableCell>
                <TableCell>NOMBRE</TableCell>
                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>CATEGORÍA</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {slice.map((i) => {
                const m = TYPE_META[i.type];
                return (
                  <TableRow key={i.id} hover>
                    <TableCell>
                      <Box component="span" sx={{ fontFamily: "var(--mono)", fontSize: "0.66rem", fontWeight: 700, color: m.color, bgcolor: `rgba(${m.rgb},.12)`, px: 1, py: 0.25, borderRadius: 99 }}>
                        {m.label}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: "var(--fg) !important", fontWeight: 600 }}>{i.title}</TableCell>
                    <TableCell sx={{ display: { xs: "none", sm: "table-cell" }, fontFamily: "var(--mono)", fontSize: "0.76rem !important" }}>#{i.tag}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Tooltip title="Editar">
                        <IconButton size="small" aria-label={`Editar ${i.title}`} onClick={() => setForm({ open: true, item: i })} sx={{ color: "var(--muted)" }}>
                          <EditOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar">
                        <IconButton size="small" aria-label={`Eliminar ${i.title}`} onClick={() => setToDelete(i)} sx={{ color: "#F87171" }}>
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
              {slice.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography sx={{ textAlign: "center", py: 3, fontFamily: "var(--mono)", color: "var(--muted)" }}>Sin resultados</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={filtered.length}
          page={current}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rows}
          onRowsPerPageChange={(e) => { setRows(Number(e.target.value)); setPage(0); }}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="Filas"
          sx={{ borderTop: "1px solid var(--line)", color: "var(--muted)" }}
        />
      </Box>

      <ItemFormDialog
        open={form.open}
        onClose={() => setForm({ open: false, item: null })}
        title={form.item ? "Editar recurso" : "Nuevo recurso"}
        initial={form.item}
        submitLabel={form.item ? "Guardar cambios" : "Publicar"}
        onSubmit={save}
      />
      <ConfirmDialog
        open={!!toDelete}
        danger
        busy={deleting}
        title="¿Eliminar este recurso?"
        text={toDelete ? `“${toDelete.title}” se borrará para todos. No se puede deshacer.` : ""}
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </Box>
  );
};
