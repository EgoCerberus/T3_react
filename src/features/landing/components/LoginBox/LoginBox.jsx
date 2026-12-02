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
  ToggleButton,
  ToggleButtonGroup,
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

export const LoginBox = ({ onNavigate, onSuccess }) => {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");

  const isFormValid = identifier.trim().length > 0 && password.length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) {
      setError("Completa tu usuario y contraseña.");
      return;
    }

    const result = login({ identifier, password, role });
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
            DEVVAULT // AUTH
          </Typography>
          <Chip
            label="SESSION"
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
          Iniciar sesión
        </Typography>
        <Typography variant="body2" sx={{ color: "#94A3B8", mb: 3 }}>
          Accede a tu bóveda de prompts, enlaces y recursos técnicos.
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2.2}>
            <ToggleButtonGroup
              value={role}
              exclusive
              fullWidth
              size="small"
              onChange={(_, value) => value && setRole(value)}
              sx={{
                bgcolor: "#090D16",
                p: 0.4,
                borderRadius: 1.5,
                border: "1px solid rgba(255, 255, 255, 0.08)",
                "& .MuiToggleButton-root": {
                  border: 0,
                  borderRadius: "10px !important",
                  color: "#94A3B8",
                  fontFamily: "monospace",
                  fontSize: "0.78rem",
                },
                "& .Mui-selected": {
                  bgcolor: "#F59E0B !important",
                  color: "#07090F !important",
                  fontWeight: 700,
                },
              }}
            >
              <ToggleButton value="user">USER</ToggleButton>
              <ToggleButton value="admin">ADMIN</ToggleButton>
            </ToggleButtonGroup>

            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Usuario *"
              fullWidth
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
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

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={!isFormValid}
              sx={{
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
              Entrar
            </Button>

            <Divider
              sx={{ borderColor: "rgba(255, 255, 255, 0.08)", my: 0.5 }}
            />

            <Stack spacing={1} alignItems="center">
              <Link
                component="button"
                type="button"
                underline="hover"
                onClick={() => onNavigate("/recuperar")}
                sx={{ color: "#F59E0B", fontWeight: 600, fontSize: "0.88rem" }}
              >
                ¿Olvidaste tu contraseña?
              </Link>

              <Typography variant="body2" sx={{ color: "#94A3B8" }}>
                ¿No tienes cuenta?{" "}
                <Link
                  component="button"
                  type="button"
                  underline="hover"
                  onClick={() => onNavigate("/registro")}
                  sx={{ color: "#F59E0B", fontWeight: 700 }}
                >
                  Regístrate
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
                  pt: 0.5,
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
