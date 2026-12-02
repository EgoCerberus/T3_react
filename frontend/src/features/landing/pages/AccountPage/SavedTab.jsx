import { useMemo } from "react";
import { Box, Button, Typography } from "@mui/material";
import { useAuth } from "../../auth/useAuth";
import { useCatalog } from "../../catalog/useCatalog";
import { ResourceCard } from "../../components/ResourceCard/ResourceCard";
import { panelSx } from "../../ui/fieldSx";

export const SavedTab = ({ actions, onNavigate }) => {
  const { user } = useAuth();
  const { items, favIds } = useCatalog();
  const saved = useMemo(() => items.filter((i) => favIds.has(i.id)), [items, favIds]);

  if (saved.length === 0) {
    return (
      <Box sx={{ ...panelSx, p: { xs: 4, md: 7 }, textAlign: "center", borderStyle: "dashed" }}>
        <Typography sx={{ fontFamily: "var(--mono)", color: "var(--amber)", mb: 1 }}>0 guardados</Typography>
        <Typography sx={{ color: "var(--muted)", mb: 2.5 }}>
          Toca la estrella ☆ de cualquier recurso y aparecerá aquí, en todos tus dispositivos.
        </Typography>
        <Button variant="outlined" onClick={() => onNavigate("/")} sx={{ borderColor: "rgba(245,158,11,.5)", color: "#F59E0B" }}>
          Explorar la biblioteca
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "grid", gap: 2.25, gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" } }}>
      {saved.map((item, idx) => (
        <ResourceCard
          key={item.id}
          item={item}
          index={idx}
          isFav
          isCopied={actions.copiedId === item.id}
          loggedIn={!!user}
          onCopy={actions.handleCopy}
          onFav={actions.handleFav}
        />
      ))}
    </Box>
  );
};
