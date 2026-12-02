import { useState } from "react";
import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import { useAuth } from "../../auth/useAuth";
import { fieldSx, panelSx, primaryBtnSx } from "../../ui/fieldSx";

const ProfileForm = ({ notify }) => {
  const { user, updateProfile } = useAuth();
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const changed = username.trim() !== user.username || email.trim().toLowerCase() !== user.email;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await updateProfile({ username, email });
    setBusy(false);
    if (r.ok) {
      setError("");
      notify("Perfil actualizado.");
    } else setError(r.error);
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ ...panelSx, p: 3 }}>
      <Typography sx={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: "1.2rem", mb: 2 }}>Datos de la cuenta</Typography>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField size="small" label="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} sx={fieldSx} />
        <TextField size="small" label="Correo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} sx={fieldSx} />
        <Box>
          <Button type="submit" variant="contained" disableElevation disabled={busy || !changed} sx={primaryBtnSx}>
            {busy ? "Guardando…" : "Guardar cambios"}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

const PasswordForm = ({ notify }) => {
  const { changePassword } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (next.length < 8) return setError("La nueva contraseña debe tener al menos 8 caracteres.");
    if (next !== confirm) return setError("Las contraseñas nuevas no coinciden.");
    setBusy(true);
    const r = await changePassword({ currentPassword: current, newPassword: next });
    setBusy(false);
    if (r.ok) {
      setError("");
      setCurrent("");
      setNext("");
      setConfirm("");
      notify("Contraseña actualizada.");
    } else setError(r.error);
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ ...panelSx, p: 3 }}>
      <Typography sx={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: "1.2rem", mb: 2 }}>Cambiar contraseña</Typography>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField size="small" type="password" label="Contraseña actual" value={current} onChange={(e) => setCurrent(e.target.value)} sx={fieldSx} autoComplete="current-password" />
        <TextField size="small" type="password" label="Nueva contraseña" value={next} onChange={(e) => setNext(e.target.value)} sx={fieldSx} autoComplete="new-password" helperText="Mínimo 8 caracteres" />
        <TextField size="small" type="password" label="Repite la nueva" value={confirm} onChange={(e) => setConfirm(e.target.value)} sx={fieldSx} autoComplete="new-password" />
        <Box>
          <Button type="submit" variant="contained" disableElevation disabled={busy || !current || !next} sx={primaryBtnSx}>
            {busy ? "Guardando…" : "Actualizar contraseña"}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

export const ProfileTab = ({ notify }) => (
  <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, alignItems: "start" }}>
    <ProfileForm notify={notify} />
    <PasswordForm notify={notify} />
  </Box>
);
