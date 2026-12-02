import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { AuthProvider } from "./auth/AuthContext";
import { LoginBox } from "./components/LoginBox/LoginBox";
import { RegisterBox } from "./components/RegisterBox/RegisterBox";
import { RecoverBox } from "./components/RecoverBox/RecoverBox";
import { VaultDashboard } from "./components/VaultDashboard/VaultDashboard";
import { VaultHeader } from "./components/VaultHeader/VaultHeader";

const VALID_ROUTES = ["/", "/login", "/registro", "/recuperar"];

const readRouteFromHash = () => {
  const hashPath = window.location.hash.replace(/^#/, "");
  return VALID_ROUTES.includes(hashPath) ? hashPath : "/";
};

const LandingView = () => {
  const [route, setRoute] = useState(readRouteFromHash);
  const [filterType, setFilterType] = useState("ALL");
  const [resetSignal, setResetSignal] = useState(0);
  const [paletteSignal, setPaletteSignal] = useState(0);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRouteFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (nextRoute) => {
    const target = VALID_ROUTES.includes(nextRoute) ? nextRoute : "/";
    window.location.hash = target === "/" ? "" : `#${target}`;
    setRoute(target);
  };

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
        route={route}
        filterType={filterType}
        onFilterChange={setFilterType}
        onNavigate={navigate}
        onResetDemo={() => setResetSignal((prev) => prev + 1)}
        onOpenPalette={() => setPaletteSignal((prev) => prev + 1)}
      />

      {route === "/login" && (
        <LoginBox onNavigate={navigate} onSuccess={() => navigate("/")} />
      )}
      {route === "/registro" && (
        <RegisterBox onNavigate={navigate} onSuccess={() => navigate("/")} />
      )}
      {route === "/recuperar" && <RecoverBox onNavigate={navigate} />}
      {route === "/" && (
        <VaultDashboard
          filterType={filterType}
          onFilterChange={setFilterType}
          onNavigate={navigate}
          resetSignal={resetSignal}
          paletteSignal={paletteSignal}
        />
      )}
    </Box>
  );
};

export const LandingPage = () => {
  return (
    <AuthProvider>
      <LandingView />
    </AuthProvider>
  );
};
