// Estilo compartido de los campos de formulario (tema oscuro de DEVVAULT).
export const fieldSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#05080D",
    borderRadius: 2,
    color: "#F1F5F9",
    fontFamily: "var(--mono)",
    fontSize: "0.85rem",
    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.12)" },
    "&:hover fieldset": { borderColor: "rgba(245, 158, 11, 0.5)" },
    "&.Mui-focused fieldset": { borderColor: "#F59E0B" },
  },
  "& .MuiInputLabel-root": { color: "#8B98AD", fontSize: "0.85rem" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#F59E0B" },
};

export const primaryBtnSx = {
  fontWeight: 700,
  bgcolor: "#F59E0B",
  color: "#06080D",
  "&:hover": { bgcolor: "#D97706" },
  "&.Mui-disabled": { bgcolor: "rgba(255,255,255,.08)", color: "rgba(255,255,255,.35)" },
};

export const panelSx = {
  borderRadius: 3,
  bgcolor: "#0A0F18",
  border: "1px solid var(--line)",
};
