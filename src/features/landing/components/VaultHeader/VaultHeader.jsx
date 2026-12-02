import {
  AppBar,
  Box,
  Button,
  Chip,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
} from "@mui/material";
import { useAuth } from "../../auth/useAuth";

export const VaultHeader = ({
  route = "/",
  filterType = "ALL",
  onFilterChange,
  onNavigate,
  onResetDemo,
}) => {
  const { user, logout } = useAuth();
  const isDashboard = route === "/";

  const handleBrandClick = () => {
    onNavigate("/");
  };

  const handleFilterSelect = (_, val) => {
    if (!val) return;
    if (!isDashboard) {
      onNavigate("/");
    }
    if (onFilterChange) {
      onFilterChange(val);
    }
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(7, 9, 15, 0.9)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <Toolbar
        sx={{ justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}
      >
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <Typography
            component="button"
            type="button"
            onClick={handleBrandClick}
            variant="h6"
            fontWeight={700}
            sx={{
              fontFamily: "monospace",
              letterSpacing: -0.5,
              color: "#F8FAFC",
              background: "transparent",
              border: 0,
              padding: 0,
              cursor: "pointer",
              "&:hover": { opacity: 0.9 },
            }}
          >
            DEV
            <Box component="span" sx={{ color: "#F59E0B" }}>
              VAULT
            </Box>
          </Typography>

          <ToggleButtonGroup
            size="small"
            exclusive
            value={isDashboard ? filterType : false}
            onChange={handleFilterSelect}
            sx={{
              bgcolor: "#0E131F",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              "& .MuiToggleButton-root": {
                border: 0,
                color: "#94A3B8",
                fontFamily: "monospace",
                fontSize: "0.75rem",
                px: 1.4,
              },
              "& .Mui-selected": {
                bgcolor: "rgba(245, 158, 11, 0.16) !important",
                color: "#F59E0B !important",
                fontWeight: 700,
              },
            }}
          >
            <ToggleButton value="ALL">ALL</ToggleButton>
            <ToggleButton value="PROMPT">PROMPTS</ToggleButton>
            <ToggleButton value="LINK">LINKS</ToggleButton>
            <ToggleButton value="TOOL">TOOLS</ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        <Stack direction="row" spacing={1.5} alignItems="center">
          {user ? (
            <>
              <Chip
                label={`${user.username || user.email} · ${user.role.toUpperCase()}`}
                size="small"
                sx={{
                  fontFamily: "monospace",
                  fontSize: "0.72rem",
                  bgcolor:
                    user.role === "admin"
                      ? "rgba(245, 158, 11, 0.15)"
                      : "rgba(56, 189, 248, 0.12)",
                  color: user.role === "admin" ? "#F59E0B" : "#38BDF8",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                }}
              />
              {isDashboard && user.role === "admin" && onResetDemo && (
                <Button
                  size="small"
                  variant="text"
                  onClick={onResetDemo}
                  sx={{
                    color: "#94A3B8",
                    fontFamily: "monospace",
                    fontSize: "0.75rem",
                  }}
                >
                  RESET
                </Button>
              )}
              <Button
                size="small"
                variant="outlined"
                onClick={logout}
                sx={{
                  borderColor: "rgba(255, 255, 255, 0.16)",
                  color: "#F8FAFC",
                  "&:hover": { borderColor: "#F59E0B", color: "#F59E0B" },
                }}
              >
                Salir
              </Button>
            </>
          ) : (
            <>
              <Button
                size="small"
                variant="outlined"
                onClick={() => onNavigate("/registro")}
                sx={{
                  borderColor: "rgba(255, 255, 255, 0.16)",
                  color: route === "/registro" ? "#F59E0B" : "#F8FAFC",
                  "&:hover": { borderColor: "#F59E0B", color: "#F59E0B" },
                }}
              >
                Registrarse
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={() => onNavigate("/login")}
                disableElevation
                sx={{
                  bgcolor: "#F59E0B",
                  color: "#07090F",
                  fontWeight: 700,
                  "&:hover": { bgcolor: "#D97706" },
                }}
              >
                Iniciar sesión
              </Button>
            </>
          )}
        </Stack>
      </Toolbar>
    </AppBar>
  );
};
