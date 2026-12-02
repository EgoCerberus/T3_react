import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { LandingPage } from "./features/landing/LandingPage";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#F59E0B" },
    background: { default: "#06080D", paper: "#0B1018" },
  },
  typography: {
    fontFamily: '"Space Grotesk", system-ui, sans-serif',
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LandingPage />
    </ThemeProvider>
  );
}
