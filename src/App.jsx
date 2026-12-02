import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { LandingPage } from "./features/landing/LandingPage";

const theme = createTheme({
  palette: {
    mode: "dark",
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LandingPage />
    </ThemeProvider>
  );
}
