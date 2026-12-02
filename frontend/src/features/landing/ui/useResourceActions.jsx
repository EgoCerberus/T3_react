import { useCallback, useState } from "react";
import { Alert, Snackbar } from "@mui/material";
import { useAuth } from "../auth/useAuth";
import { useCatalog } from "../catalog/useCatalog";

/**
 * Acciones de una tarjeta de recurso (copiar, guardar) + el aviso (toast) que las acompaña.
 * Lo usan el Dashboard y la página "Mi cuenta".
 */
export const useResourceActions = (onNavigate) => {
  const { user } = useAuth();
  const { toggleFav } = useCatalog();
  const [toastState, setToastState] = useState({ msg: "", severity: "success" });
  const [copiedId, setCopiedId] = useState(null);

  const notify = useCallback((msg, severity = "success") => setToastState({ msg, severity }), []);

  const handleCopy = useCallback(
    async (item) => {
      if (!user) {
        notify("Inicia sesión para copiar recursos.", "info");
        onNavigate("/login");
        return;
      }
      try {
        await navigator.clipboard.writeText(item.value);
        setCopiedId(item.id);
        notify(`Copiado: ${item.title}`);
        setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1600);
      } catch {
        notify("No se pudo copiar.", "error");
      }
    },
    [user, onNavigate, notify],
  );

  const handleFav = useCallback(
    async (id) => {
      if (!user) {
        notify("Inicia sesión para guardar favoritos.", "info");
        onNavigate("/login");
        return;
      }
      const r = await toggleFav(id);
      if (!r.ok) notify(r.error, "error");
    },
    [user, onNavigate, toggleFav, notify],
  );

  const toast = (
    <Snackbar
      open={!!toastState.msg}
      autoHideDuration={2800}
      onClose={() => setToastState((s) => ({ ...s, msg: "" }))}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <Alert
        severity={toastState.severity}
        variant="outlined"
        onClose={() => setToastState((s) => ({ ...s, msg: "" }))}
        sx={{ fontFamily: "var(--mono)", fontSize: "0.8rem", bgcolor: "#0F1724", color: "#E2E8F0" }}
      >
        {toastState.msg}
      </Alert>
    </Snackbar>
  );

  return { copiedId, handleCopy, handleFav, notify, toast };
};
