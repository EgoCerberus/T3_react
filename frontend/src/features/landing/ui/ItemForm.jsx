import { useState } from "react";
import { Alert, Box, Button, Dialog, DialogContent, DialogTitle, MenuItem, Stack, TextField } from "@mui/material";
import { fieldSx, primaryBtnSx } from "./fieldSx";

const isHttpUrl = (s) => {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Formulario de recurso. Sirve para: crear (admin), editar (admin) y sugerir (usuario).
 * `onSubmit(datos)` debe devolver una promesa con { ok, error }.
 */
export const ItemForm = ({ initial, submitLabel = "Guardar", onSubmit, onCancel }) => {
  const [type, setType] = useState(initial?.type || "PROMPT");
  const [title, setTitle] = useState(initial?.title || "");
  const [tag, setTag] = useState(initial?.tag || "");
  const [summary, setSummary] = useState(initial?.summary || "");
  const [value, setValue] = useState(initial?.value || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!title.trim() || !value.trim()) {
      setError("Indica el nombre y el contenido (prompt o URL).");
      return;
    }
    if (type !== "PROMPT" && !isHttpUrl(value.trim())) {
      setError("Para LINK y TOOL el contenido debe ser una URL que empiece con http:// o https://");
      return;
    }
    setError("");
    setBusy(true);
    const r = await onSubmit({ type, title, tag, summary, value });
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
    } else if (!initial) {
      setTitle("");
      setTag("");
      setSummary("");
      setValue("");
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      {error && (
        <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr 1fr" } }}>
        <TextField size="small" label="Nombre" value={title} onChange={(e) => setTitle(e.target.value)} sx={fieldSx} inputProps={{ maxLength: 120 }} />
        <TextField select size="small" label="Tipo" value={type} onChange={(e) => setType(e.target.value)} sx={fieldSx}>
          <MenuItem value="PROMPT">Prompt</MenuItem>
          <MenuItem value="LINK">Link</MenuItem>
          <MenuItem value="TOOL">Tool</MenuItem>
        </TextField>
        <TextField size="small" label="Categoría (Git, Web3…)" value={tag} onChange={(e) => setTag(e.target.value)} sx={fieldSx} inputProps={{ maxLength: 40 }} />
        <TextField size="small" label="Descripción corta" value={summary} onChange={(e) => setSummary(e.target.value)} sx={{ ...fieldSx, gridColumn: { sm: "1 / -1" } }} inputProps={{ maxLength: 300 }} />
        <TextField
          size="small"
          multiline
          minRows={type === "PROMPT" ? 4 : 1}
          maxRows={10}
          label={type === "PROMPT" ? "Prompt (usa {{variables}}) o URL" : "URL / Descarga"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          sx={{ ...fieldSx, gridColumn: { sm: "1 / -1" } }}
        />
      </Box>
      <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" disableElevation disabled={busy} sx={primaryBtnSx}>
          {busy ? "Guardando…" : submitLabel}
        </Button>
        {onCancel && (
          <Button onClick={onCancel} disabled={busy} sx={{ color: "var(--muted)" }}>
            Cancelar
          </Button>
        )}
      </Stack>
    </Box>
  );
};

export const ItemFormDialog = ({ open, onClose, title, initial, submitLabel, onSubmit }) => (
  <Dialog
    open={open}
    onClose={onClose}
    fullWidth
    maxWidth="sm"
    PaperProps={{ sx: { bgcolor: "#0A0F18", backgroundImage: "none", border: "1px solid rgba(255,255,255,.12)", borderRadius: 3 } }}
  >
    <DialogTitle sx={{ fontFamily: "var(--display)", fontWeight: 700 }}>{title}</DialogTitle>
    <DialogContent sx={{ pt: "8px !important" }}>
      {/* key: al abrir otro recurso se reinicia el formulario */}
      {open && <ItemForm key={initial?.id ?? "new"} initial={initial} submitLabel={submitLabel} onSubmit={onSubmit} onCancel={onClose} />}
    </DialogContent>
  </Dialog>
);
