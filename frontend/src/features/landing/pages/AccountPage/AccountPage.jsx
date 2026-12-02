import { useState } from "react";
import { Box, Stack, Tab, Tabs, Typography } from "@mui/material";
import { useAuth } from "../../auth/useAuth";
import { useCatalog } from "../../catalog/useCatalog";
import { PageShell } from "../../ui/PageShell";
import { tabsSx } from "../../ui/tabsSx";
import { useResourceActions } from "../../ui/useResourceActions";
import { ProfileTab } from "./ProfileTab";
import { SavedTab } from "./SavedTab";
import { SuggestTab } from "./SuggestTab";

export const AccountPage = ({ onNavigate }) => {
  const { user } = useAuth();
  const { favIds, items } = useCatalog();
  const actions = useResourceActions(onNavigate);
  const [tab, setTab] = useState("saved");

  const savedCount = items.filter((i) => favIds.has(i.id)).length;
  const isAdmin = user.role === "admin";

  return (
    <PageShell
      eyebrow="~/mi-cuenta"
      title={`Hola, ${user.username}`}
      subtitle={user.email}
      actions={
        <Stack direction="row" spacing={1} alignItems="center">
          <Box
            sx={{
              px: 1.4,
              py: 0.5,
              borderRadius: 99,
              fontFamily: "var(--mono)",
              fontSize: "0.72rem",
              fontWeight: 700,
              color: isAdmin ? "#F59E0B" : "#22D3EE",
              border: `1px solid ${isAdmin ? "rgba(245,158,11,.4)" : "rgba(34,211,238,.35)"}`,
              bgcolor: isAdmin ? "rgba(245,158,11,.1)" : "rgba(34,211,238,.08)",
            }}
          >
            {isAdmin ? "ADMIN" : "USER"}
          </Box>
          <Typography sx={{ fontFamily: "var(--mono)", fontSize: "0.72rem", color: "var(--muted)" }}>
            miembro desde {new Date(user.createdAt).toLocaleDateString("es")}
          </Typography>
        </Stack>
      }
    >
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={tabsSx}>
        <Tab value="saved" label={`GUARDADOS (${savedCount})`} />
        <Tab value="suggest" label="SUGERIR RECURSO" />
        <Tab value="profile" label="PERFIL" />
      </Tabs>

      {tab === "saved" && <SavedTab actions={actions} onNavigate={onNavigate} />}
      {tab === "suggest" && <SuggestTab notify={actions.notify} />}
      {tab === "profile" && <ProfileTab notify={actions.notify} />}

      {actions.toast}
    </PageShell>
  );
};
