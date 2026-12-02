import { useCallback, useEffect, useState } from "react";
import { Alert, Box, CircularProgress, Stack, Typography } from "@mui/material";
import { api } from "../../../../api/client";
import { TYPE_META } from "../../data/typeMeta";
import { panelSx } from "../../ui/fieldSx";
import { ItemForm } from "../../ui/ItemForm";
import { StatusChip } from "../../ui/StatusChip";

export const SuggestTab = ({ notify }) => {
  const [list, setList] = useState(null); // null = cargando
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await api.get("/suggestions/mine");
      setList(r.suggestions);
      setLoadError("");
    } catch (e) {
      setLoadError(e.message);
      setList([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (data) => {
    try {
      await api.post("/suggestions", data);
      notify("¡Gracias! Tu sugerencia quedó en revisión.");
      load();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  };

  return (
    <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1.1fr 1fr" }, alignItems: "start" }}>
      <Box sx={{ ...panelSx, p: 3 }}>
        <Typography sx={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: "1.2rem" }}>Sugerir un recurso</Typography>
        <Typography sx={{ color: "var(--muted)", fontSize: "0.88rem", mb: 2.5, mt: 0.5 }}>
          ¿Conoces un prompt, link o tool que le sirva a otros devs? Un admin lo revisará y, si lo aprueba, se publica en la biblioteca.
        </Typography>
        <ItemForm submitLabel="Enviar sugerencia" onSubmit={submit} />
      </Box>

      <Box sx={{ ...panelSx, p: 3 }}>
        <Typography sx={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: "1.2rem", mb: 2 }}>Mis sugerencias</Typography>
        {list === null && (
          <Stack alignItems="center" sx={{ py: 4 }}>
            <CircularProgress size={26} sx={{ color: "var(--amber)" }} />
          </Stack>
        )}
        {loadError && <Alert severity="error">{loadError}</Alert>}
        {list?.length === 0 && !loadError && (
          <Typography sx={{ color: "var(--muted)", fontFamily: "var(--mono)", fontSize: "0.82rem" }}>
            Aún no has enviado ninguna.
          </Typography>
        )}
        <Stack spacing={1.25}>
          {list?.map((s) => {
            const meta = TYPE_META[s.type];
            return (
              <Box key={s.id} sx={{ p: 1.5, borderRadius: 2, bgcolor: "#05080D", border: "1px solid var(--line)" }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                    <Box component="span" sx={{ fontFamily: "var(--mono)", fontSize: "0.64rem", fontWeight: 700, color: meta.color }}>
                      {meta.label}
                    </Box>
                    <Typography noWrap sx={{ fontWeight: 600, fontSize: "0.92rem" }}>{s.title}</Typography>
                  </Stack>
                  <StatusChip status={s.status} />
                </Stack>
                {s.adminNote && (
                  <Typography sx={{ mt: 0.75, fontSize: "0.8rem", color: "var(--muted)" }}>
                    Nota del admin: {s.adminNote}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
};
