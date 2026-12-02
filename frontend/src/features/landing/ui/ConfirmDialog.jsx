import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";

export const ConfirmDialog = ({ open, title, text, confirmLabel = "Confirmar", danger, busy, onConfirm, onClose }) => (
  <Dialog
    open={open}
    onClose={busy ? undefined : onClose}
    PaperProps={{ sx: { bgcolor: "#0A0F18", backgroundImage: "none", border: "1px solid rgba(255,255,255,.12)", borderRadius: 3 } }}
  >
    <DialogTitle sx={{ fontFamily: "var(--display)", fontWeight: 700 }}>{title}</DialogTitle>
    <DialogContent>
      <DialogContentText sx={{ color: "var(--muted)" }}>{text}</DialogContentText>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2 }}>
      <Button onClick={onClose} disabled={busy} sx={{ color: "var(--muted)" }}>
        Cancelar
      </Button>
      <Button
        onClick={onConfirm}
        disabled={busy}
        variant="contained"
        disableElevation
        sx={{ fontWeight: 700, bgcolor: danger ? "#EF4444" : "#F59E0B", color: danger ? "#fff" : "#06080D", "&:hover": { bgcolor: danger ? "#DC2626" : "#D97706" } }}
      >
        {busy ? "Procesando…" : confirmLabel}
      </Button>
    </DialogActions>
  </Dialog>
);
