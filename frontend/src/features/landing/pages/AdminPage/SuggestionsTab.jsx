import { useCallback, useEffect, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Stack, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from "@mui/material";
import { CheckRounded, CloseRounded } from "@mui/icons-material";
import { api } from "../../../../api/client";
import { useCatalog } from "../../catalog/useCatalog";
import { TYPE_META } from "../../data/typeMeta";
import { fieldSx, panelSx } from "../../ui/fieldSx";
import { StatusChip } from "../../ui/StatusChip";

export const SuggestionsTab = ({ notify, onChange }) => {
  const { loadItems } = useCatalog();
  const [status, setStatus] = useState("pending");
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [note, setNote] = useState("");

  const load = useCallback(async (st) => {
    setList(null);
    try {
      const r = await api.get(`/suggestions?status=${st}`);
      setList(r.suggestions);
      setError("");
    } catch (e) {
      setError(e.message);
      setList([]);
    }
  }, []);

  useEffect(() => {
    load(status);
  }, [status, load]);

  const approve = async (s) => {
    setBusyId(s.id);
    try {
      await api.post(`/suggestions/${s.id}/approve`);
      notify(`Aprobada: “${s.title}” ya está en la biblioteca.`);
      await Promise.all([load(status), loadItems()]);
      onChange();
    } catch (e) {
      notify(e.message, "error");
    }
    setBusyId(null);
  };

  const reject = async () => {
    const s = rejecting;
    setBusyId(s.id);
    try {
      await api.post(`/suggestions/${s.id}/reject`, { note });
      notify("Sugerencia rechazada.");
      setRejecting(null);
      setNote("");
      await load(status);
      onChange();
    } catch (e) {
      notify(e.message, "error");
    }
    setBusyId(null);
  };

  return (
    <Box>
      <ToggleButtonGroup
        size="small"
        exclusive
        value={status}
        onChange={(_, v) => v && setStatus(v)}
        sx={{ mb: 2.5, "& .MuiToggleButton-root": { fontFamily: "var(--mono)", fontSize: "0.72rem", color: "var(--muted)", px: 2 }, "& .Mui-selected": { color: "#F59E0B !important", bgcolor: "rgba(245,158,11,.12) !important" } }}
      >
        <ToggleButton value="pending">EN REVISIÓN</ToggleButton>
        <ToggleButton value="approved">APROBADAS</ToggleButton>
        <ToggleButton value="rejected">RECHAZADAS</ToggleButton>
      </ToggleButtonGroup>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {list === null && (
        <Stack alignItems="center" sx={{ py: 6 }}><CircularProgress size={28} sx={{ color: "var(--amber)" }} /></Stack>
      )}
      {list?.length === 0 && !error && (
        <Box sx={{ ...panelSx, p: 5, textAlign: "center", borderStyle: "dashed" }}>
          <Typography sx={{ fontFamily: "var(--mono)", color: "var(--muted)" }}>
            {status === "pending" ? "Todo al día: no hay sugerencias pendientes ✔" : "No hay sugerencias en este estado."}
          </Typography>
        </Box>
      )}

      <Stack spacing={1.75}>
        {list?.map((s) => {
          const meta = TYPE_META[s.type];
          return (
            <Box key={s.id} sx={{ ...panelSx, p: 2.25 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} flexWrap="wrap" useFlexGap>
                <Box sx={{ minWidth: 0 }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Box component="span" sx={{ fontFamily: "var(--mono)", fontSize: "0.68rem", fontWeight: 700, color: meta.color, bgcolor: `rgba(${meta.rgb},.12)`, px: 1, py: 0.2, borderRadius: 99 }}>
                      {meta.label}
                    </Box>
                    <Typography sx={{ fontWeight: 700, fontFamily: "var(--display)", fontSize: "1.05rem" }}>{s.title}</Typography>
                    <StatusChip status={s.status} />
                  </Stack>
                  <Typography sx={{ color: "var(--muted)", fontSize: "0.8rem", mt: 0.5 }}>
                    por <b style={{ color: "#C3CCDA" }}>{s.author}</b> · #{s.tag} · {new Date(s.createdAt).toLocaleDateString("es")}
                  </Typography>
                  {s.summary && <Typography sx={{ color: "#C3CCDA", fontSize: "0.88rem", mt: 1 }}>{s.summary}</Typography>}
                </Box>
                {s.status === "pending" && (
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small" variant="contained" disableElevation disabled={busyId === s.id}
                      startIcon={<CheckRounded />} onClick={() => approve(s)}
                      sx={{ fontWeight: 700, bgcolor: "#34D399", color: "#06080D", "&:hover": { bgcolor: "#10B981" } }}
                    >
                      Aprobar
                    </Button>
                    <Button
                      size="small" variant="outlined" disabled={busyId === s.id}
                      startIcon={<CloseRounded />} onClick={() => { setRejecting(s); setNote(""); }}
                      sx={{ color: "#F87171", borderColor: "rgba(248,113,113,.5)" }}
                    >
                      Rechazar
                    </Button>
                  </Stack>
                )}
              </Stack>
              <Box component="pre" sx={{ m: 0, mt: 1.5, p: 1.25, borderRadius: 2, bgcolor: "#05080D", border: "1px solid var(--line)", fontFamily: "var(--mono)", fontSize: "0.74rem", color: "#C3CCDA", whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 140, overflow: "auto" }}>
                {s.value}
              </Box>
              {s.adminNote && <Typography sx={{ mt: 1, fontSize: "0.8rem", color: "var(--muted)" }}>Nota: {s.adminNote}</Typography>}
            </Box>
          );
        })}
      </Stack>

      <Dialog
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        fullWidth maxWidth="xs"
        PaperProps={{ sx: { bgcolor: "#0A0F18", backgroundImage: "none", border: "1px solid rgba(255,255,255,.12)", borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontFamily: "var(--display)", fontWeight: 700 }}>Rechazar sugerencia</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "var(--muted)", fontSize: "0.88rem", mb: 2 }}>
            Puedes dejar una nota para que {rejecting?.author} sepa el motivo (opcional).
          </Typography>
          <TextField
            fullWidth multiline minRows={2} size="small" label="Motivo" value={note}
            onChange={(e) => setNote(e.target.value)} sx={fieldSx} inputProps={{ maxLength: 300 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRejecting(null)} sx={{ color: "var(--muted)" }}>Cancelar</Button>
          <Button onClick={reject} variant="contained" disableElevation sx={{ fontWeight: 700, bgcolor: "#EF4444", "&:hover": { bgcolor: "#DC2626" } }}>
            Rechazar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
