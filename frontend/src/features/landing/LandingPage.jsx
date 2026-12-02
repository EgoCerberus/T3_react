import { lazy, Suspense, useEffect, useState } from "react";
import { Box, CircularProgress } from "@mui/material";
import { AuthProvider } from "./auth/AuthContext";
import { useAuth } from "./auth/useAuth";
import { CatalogProvider } from "./catalog/CatalogContext";
import { VaultDashboard } from "./components/VaultDashboard/VaultDashboard";
import { VaultHeader } from "./components/VaultHeader/VaultHeader";

const LoginBox = lazy(() => import("./components/LoginBox/LoginBox").then((m) => ({ default: m.LoginBox })));
const RegisterBox = lazy(() => import("./components/RegisterBox/RegisterBox").then((m) => ({ default: m.RegisterBox })));
const RecoverBox = lazy(() => import("./components/RecoverBox/RecoverBox").then((m) => ({ default: m.RecoverBox })));
const AccountPage = lazy(() => import("./pages/AccountPage/AccountPage").then((m) => ({ default: m.AccountPage })));
const AdminPage = lazy(() => import("./pages/AdminPage/AdminPage").then((m) => ({ default: m.AdminPage })));

const VALID_ROUTES = ["/", "/login", "/registro", "/recuperar", "/cuenta", "/admin"];

const readRouteFromHash = () => {
  const hashPath = window.location.hash.replace(/^#/, "");
  return VALID_ROUTES.includes(hashPath) ? hashPath : "/";
};

const LandingView = () => {
  const { user, loading } = useAuth();
  const [route, setRoute] = useState(readRouteFromHash);
  const [filterType, setFilterType] = useState("ALL");
  const [paletteSignal, setPaletteSignal] = useState(0);

  useEffect(() => {
    const onHashChange = () => setRoute(readRouteFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (nextRoute) => {
    const target = VALID_ROUTES.includes(nextRoute) ? nextRoute : "/";
    window.location.hash = target === "/" ? "" : `#${target}`;
    setRoute(target);
    window.scrollTo({ top: 0 });
  };

  // Protección de rutas (la seguridad real está en el servidor; esto es solo la parte visual).
  let view = route;
  if (!loading) {
    if ((route === "/cuenta" || route === "/admin") && !user) view = "/login";
    else if (route === "/admin" && user.role !== "admin") view = "/cuenta";
    else if ((route === "/login" || route === "/registro" || route === "/recuperar") && user) view = "/";
  }

  const waitingSession = loading && ["/cuenta", "/admin"].includes(route);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#06080D",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <VaultHeader
        route={view}
        filterType={filterType}
        onFilterChange={setFilterType}
        onNavigate={navigate}
        onOpenPalette={() => setPaletteSignal((prev) => prev + 1)}
      />

      <Box component="main" sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
      {waitingSession && (
        <Box sx={{ flex: 1, display: "grid", placeItems: "center" }}>
          <CircularProgress sx={{ color: "var(--amber)" }} aria-label="Cargando" />
        </Box>
      )}

      {!waitingSession && (
        <Suspense fallback={<Box sx={{ flex: 1 }} />}>
          {view === "/login" && (
            <LoginBox onNavigate={navigate} onSuccess={() => navigate("/")} />
          )}
          {view === "/registro" && (
            <RegisterBox onNavigate={navigate} onSuccess={() => navigate("/")} />
          )}
          {view === "/recuperar" && <RecoverBox onNavigate={navigate} />}
          {view === "/cuenta" && <AccountPage onNavigate={navigate} />}
          {view === "/admin" && <AdminPage onNavigate={navigate} />}
          {view === "/" && (
            <VaultDashboard
              filterType={filterType}
              onFilterChange={setFilterType}
              onNavigate={navigate}
              paletteSignal={paletteSignal}
            />
          )}
        </Suspense>
      )}
      </Box>
    </Box>
  );
};

export const LandingPage = () => (
  <AuthProvider>
    <CatalogProvider>
      <LandingView />
    </CatalogProvider>
  </AuthProvider>
);
