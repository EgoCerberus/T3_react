import { useCallback, useEffect, useState } from "react";
import { Box, Tab, Tabs, Typography } from "@mui/material";
import { api } from "../../../../api/client";
import { PageShell } from "../../ui/PageShell";
import { panelSx } from "../../ui/fieldSx";
import { tabsSx } from "../../ui/tabsSx";
import { useResourceActions } from "../../ui/useResourceActions";
import { ItemsTab } from "./ItemsTab";
import { SuggestionsTab } from "./SuggestionsTab";
import { UsersTab } from "./UsersTab";

const StatCard = ({ label, value, color }) => (
  <Box sx={{ ...panelSx, p: 2.25 }}>
    <Typography sx={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: "2rem", lineHeight: 1, color }}>
      {value ?? "–"}
    </Typography>
    <Typography sx={{ mt: 0.75, fontFamily: "var(--mono)", fontSize: "0.68rem", letterSpacing: 1, color: "var(--muted)" }}>
      {label}
    </Typography>
  </Box>
);

export const AdminPage = ({ onNavigate }) => {
  const actions = useResourceActions(onNavigate);
  const [tab, setTab] = useState("suggestions");
  const [stats, setStats] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      const r = await api.get("/users/stats");
      setStats(r.stats);
    } catch {
      // las estadísticas son decorativas: si fallan no bloqueamos el panel
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <PageShell eyebrow="~/admin" title="Panel de administración" subtitle="Gestiona recursos, revisa sugerencias y controla a los usuarios.">
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, mb: 4 }}>
        <StatCard label="USUARIOS" value={stats?.users} color="#22D3EE" />
        <StatCard label="RECURSOS" value={stats?.items} color="#34D399" />
        <StatCard label="SUGERENCIAS PENDIENTES" value={stats?.pendingSuggestions} color="#F59E0B" />
        <StatCard label="FAVORITOS GUARDADOS" value={stats?.favorites} color="#E2E8F0" />
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={tabsSx}>
        <Tab value="suggestions" label={`SUGERENCIAS${stats?.pendingSuggestions ? ` (${stats.pendingSuggestions})` : ""}`} />
        <Tab value="users" label="USUARIOS" />
        <Tab value="items" label="RECURSOS" />
      </Tabs>

      {tab === "suggestions" && <SuggestionsTab notify={actions.notify} onChange={loadStats} />}
      {tab === "users" && <UsersTab notify={actions.notify} onChange={loadStats} />}
      {tab === "items" && <ItemsTab notify={actions.notify} onChange={loadStats} />}

      {actions.toast}
    </PageShell>
  );
};
