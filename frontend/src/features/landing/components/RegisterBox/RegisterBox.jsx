import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "../../auth/useAuth";

const inputSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#090D16",
    borderRadius: 1.5,
    color: "#F8FAFC",
    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.12)" },
    "&:hover fieldset": { borderColor: "rgba(245, 158, 11, 0.55)" },
    "&.Mui-focused fieldset": { borderColor: "#F59E0B" },
  },
  "& .MuiInputLabel-root": { color: "#94A3B8" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#F59E0B" },
};

export const RegisterBox = ({ onNavigate, onSuccess }) => {
  const { register } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isFormValid =
    username.trim().length > 0 &&
    email.trim().includes("@") &&
    password.length > 0 &&
    confirmPassword.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!isFormValid) {
      setError("Completa todos los campos obligatorios.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setBusy(true);
    const result = await register({ username, email, password });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError("");
    if (onSuccess) onSuccess();
  };

  return (
    <Box
      sx={{
        flex: 1,
        bgcolor: "#07090F",
        color: "#F8FAFC",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 5,
        backgroundImage:
          "radial-gradient(circle at 50% 0%, rgba(245, 158, 11, 0.08), transparent 55%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 430,
          bgcolor: "#0E131F",
          color: "#F8FAFC",
          borderRadius: 2,
          p: { xs: 3, sm: 4 },
          border: "1px solid rgba(255, 255, 255, 0.09)",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Typography
            variant="caption"
            sx={{
              fontFamily: "monospace",
              color: "#F59E0B",
              letterSpacing: 1.2,
            }}
          >
            DEVVAULT // REGISTER
          </Typography>
          <Chip
            label="NEW DEV"
            size="small"
            sx={{
              fontFamily: "monospace",
              fontSize: "0.7rem",
              bgcolor: "rgba(245, 158, 11, 0.12)",
              color: "#F59E0B",
              border: "1px solid rgba(245, 158, 11, 0.28)",
            }}
          />
        </Stack>

        <Typography variant="h4" fontWeight={700} sx={{ mb: 0.75 }}>
          Crear cuenta
        </Typography>
        <Typography variant="body2" sx={{ color: "#94A3B8", mb: 3 }}>
          Configura tu identidad para guardar y copiar snippets.
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Usuario *"
              fullWidth
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              sx={inputSx}
            />

            <TextField
              label="Correo *"
              type="email"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={inputSx}
            />

            <TextField
              label="Contraseña *"
              type={showPassword ? "text" : "password"}
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      sx={{
                        color: "#94A3B8",
                        fontFamily: "monospace",
                        fontSize: "0.75rem",
                      }}
                      aria-label="Mostrar u ocultar contraseña"
                    >
                      {showPassword ? "HIDE" : "SHOW"}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={inputSx}
            />

            <TextField
              label="Confirmar contraseña *"
              type={showConfirm ? "text" : "password"}
              fullWidth
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirm((prev) => !prev)}
                      edge="end"
                      sx={{
                        color: "#94A3B8",
                        fontFamily: "monospace",
                        fontSize: "0.75rem",
                      }}
                      aria-label="Mostrar u ocultar confirmación de contraseña"
                    >
                      {showConfirm ? "HIDE" : "SHOW"}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={inputSx}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={!isFormValid || busy}
              sx={{
                mt: 0.5,
                py: 1.35,
                borderRadius: 1.5,
                fontWeight: 700,
                bgcolor: "#F59E0B",
                color: "#07090F",
                "&:hover": { bgcolor: "#D97706" },
                "&.Mui-disabled": {
                  bgcolor: "rgba(255, 255, 255, 0.08)",
                  color: "rgba(248, 250, 252, 0.35)",
                },
              }}
            >
              Registrarme
            </Button>

            <Divider
              sx={{ borderColor: "rgba(255, 255, 255, 0.08)", my: 0.5 }}
            />

            <Stack spacing={1} alignItems="center">
              <Typography variant="body2" sx={{ color: "#94A3B8" }}>
                ¿Ya tienes cuenta?{" "}
                <Link
                  component="button"
                  type="button"
                  underline="hover"
                  onClick={() => onNavigate("/login")}
                  sx={{ color: "#F59E0B", fontWeight: 700 }}
                >
                  Inicia sesión
                </Link>
              </Typography>

              <Link
                component="button"
                type="button"
                underline="hover"
                onClick={() => onNavigate("/")}
                sx={{
                  color: "#64748B",
                  fontFamily: "monospace",
                  fontSize: "0.78rem",
                }}
              >
                ← Volver al dashboard
              </Link>
            </Stack>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
};
