import { useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Divider,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  AdminPanelSettingsOutlined,
  KeyboardArrowDownRounded,
  LogoutRounded,
  PersonOutlineRounded,
  SearchRounded,
} from "@mui/icons-material";
import { useAuth } from "../../auth/useAuth";

export const VaultHeader = ({
  route = "/",
  filterType = "ALL",
  onFilterChange,
  onNavigate,
  onOpenPalette,
}) => {
  const { user, logout } = useAuth();
  const isDashboard = route === "/";
  const isAdmin = user?.role === "admin";
  const [anchor, setAnchor] = useState(null);

  const handleFilterSelect = (_, val) => {
    if (!val) return;
    if (!isDashboard) onNavigate("/");
    if (onFilterChange) onFilterChange(val);
  };

  const go = (path) => {
    setAnchor(null);
    onNavigate(path);
  };

  const handleLogout = () => {
    setAnchor(null);
    logout();
    onNavigate("/");
  };

  const accent = isAdmin
    ? { c: "#F59E0B", bg: "rgba(245,158,11,.12)", bd: "rgba(245,158,11,.35)" }
    : { c: "#22D3EE", bg: "rgba(34,211,238,.1)", bd: "rgba(34,211,238,.3)" };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(6, 8, 13, 0.78)",
        backgroundImage: "none",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, py: { xs: 0.75, md: 0 } }}>
        <Stack direction="row" spacing={2.5} alignItems="center" flexWrap="wrap" useFlexGap>
          <Box
            component="button"
            type="button"
            onClick={() => onNavigate("/")}
            sx={{
              all: "unset",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 1,
              "&:focus-visible": { outline: "2px solid var(--amber)", outlineOffset: 4, borderRadius: 1 },
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                width: 30,
                height: 30,
                display: "grid",
                placeItems: "center",
                borderRadius: 1.75,
                background: "linear-gradient(135deg, #F59E0B, #B45309)",
                color: "#06080D",
                fontFamily: "var(--mono)",
                fontWeight: 700,
                fontSize: "0.8rem",
                boxShadow: "0 0 24px -4px rgba(245,158,11,.7)",
              }}
            >
              {">_"}
            </Box>
            <Typography
              sx={{
                fontFamily: "var(--mono)",
                fontWeight: 700,
                letterSpacing: -0.5,
                fontSize: "1.1rem",
                color: "var(--fg)",
              }}
            >
              DEV<Box component="span" sx={{ color: "var(--amber)" }}>VAULT</Box>
            </Typography>
          </Box>

          <ToggleButtonGroup
            size="small"
            exclusive
            value={isDashboard ? filterType : false}
            onChange={handleFilterSelect}
            sx={{
              display: { xs: "none", sm: "inline-flex" },
              bgcolor: "rgba(255,255,255,0.03)",
              border: "1px solid var(--line)",
              borderRadius: 2,
              "& .MuiToggleButton-root": {
                border: 0,
                borderRadius: "8px !important",
                color: "var(--muted)",
                fontFamily: "var(--mono)",
                fontSize: "0.72rem",
                px: { xs: 1, sm: 1.4 },
                m: 0.35,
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

        <Stack direction="row" spacing={1.25} alignItems="center">
          {isDashboard && (
            <Box
              component="button"
              type="button"
              onClick={onOpenPalette}
              sx={{
                all: "unset",
                cursor: "pointer",
                display: { xs: "none", md: "inline-flex" },
                alignItems: "center",
                gap: 1,
                px: 1.4,
                py: 0.7,
                borderRadius: 2,
                border: "1px solid var(--line)",
                color: "var(--muted)",
                fontFamily: "var(--mono)",
                fontSize: "0.74rem",
                "&:hover": { borderColor: "var(--amber)", color: "var(--fg)" },
                "&:focus-visible": { outline: "2px solid var(--amber)" },
              }}
            >
              <SearchRounded sx={{ fontSize: 16 }} />
              Buscar
              <Box component="kbd" sx={{ fontSize: "0.64rem", px: 0.7, borderRadius: 0.75, border: "1px solid rgba(255,255,255,.18)" }}>
                Ctrl K
              </Box>
            </Box>
          )}

          {user ? (
            <>
              <Box
                component="button"
                type="button"
                onClick={(e) => setAnchor(e.currentTarget)}
                aria-haspopup="menu"
                aria-expanded={!!anchor}
                aria-label="Menú de la cuenta"
                sx={{
                  all: "unset",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.9,
                  pl: 0.6,
                  pr: 1,
                  py: 0.5,
                  borderRadius: 99,
                  fontFamily: "var(--mono)",
                  fontSize: "0.74rem",
                  color: accent.c,
                  bgcolor: accent.bg,
                  border: `1px solid ${accent.bd}`,
                  "&:hover": { filter: "brightness(1.2)" },
                  "&:focus-visible": { outline: `2px solid ${accent.c}`, outlineOffset: 2 },
                }}
              >
                <Box
                  sx={{
                    width: 24,
                    height: 24,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "50%",
                    bgcolor: accent.c,
                    color: "#06080D",
                    fontWeight: 700,
                    fontSize: "0.72rem",
                  }}
                >
                  {user.username.charAt(0).toUpperCase()}
                </Box>
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  {user.username} · {user.role.toUpperCase()}
                </Box>
                <KeyboardArrowDownRounded sx={{ fontSize: 16 }} />
              </Box>

              <Menu
                anchorEl={anchor}
                open={!!anchor}
                onClose={() => setAnchor(null)}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                slotProps={{
                  paper: {
                    sx: {
                      mt: 1,
                      minWidth: 210,
                      bgcolor: "#0A0F18",
                      backgroundImage: "none",
                      border: "1px solid rgba(255,255,255,.12)",
                      borderRadius: 2.5,
                    },
                  },
                }}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: "0.9rem" }}>{user.username}</Typography>
                  <Typography sx={{ fontSize: "0.74rem", color: "var(--muted)" }}>{user.email}</Typography>
                </Box>
                <Divider sx={{ borderColor: "var(--line)" }} />
                <MenuItem onClick={() => go("/cuenta")} selected={route === "/cuenta"}>
                  <ListItemIcon><PersonOutlineRounded fontSize="small" /></ListItemIcon>
                  Mi cuenta
                </MenuItem>
                {isAdmin && (
                  <MenuItem onClick={() => go("/admin")} selected={route === "/admin"}>
                    <ListItemIcon><AdminPanelSettingsOutlined fontSize="small" /></ListItemIcon>
                    Panel admin
                  </MenuItem>
                )}
                <Divider sx={{ borderColor: "var(--line)" }} />
                <MenuItem onClick={handleLogout} sx={{ color: "#F87171" }}>
                  <ListItemIcon><LogoutRounded fontSize="small" sx={{ color: "#F87171" }} /></ListItemIcon>
                  Cerrar sesión
                </MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Button
                size="small"
                variant="outlined"
                onClick={() => onNavigate("/registro")}
                sx={{
                  display: { xs: "none", sm: "inline-flex" },
                  borderColor: "rgba(255,255,255,0.16)",
                  color: route === "/registro" ? "#F59E0B" : "var(--fg)",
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
                  color: "#06080D",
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
