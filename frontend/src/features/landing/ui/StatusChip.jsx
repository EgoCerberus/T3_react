import { Box } from "@mui/material";

const MAP = {
  pending: { label: "En revisión", color: "#F59E0B" },
  approved: { label: "Aprobada", color: "#34D399" },
  rejected: { label: "Rechazada", color: "#F87171" },
};

export const StatusChip = ({ status }) => {
  const m = MAP[status] || MAP.pending;
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        px: 1,
        py: 0.25,
        borderRadius: 99,
        fontFamily: "var(--mono)",
        fontSize: "0.66rem",
        fontWeight: 700,
        color: m.color,
        border: `1px solid ${m.color}55`,
        bgcolor: `${m.color}18`,
      }}
    >
      {m.label}
    </Box>
  );
};
