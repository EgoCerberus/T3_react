import { Box, Container, Typography } from "@mui/material";

export const PageShell = ({ eyebrow, title, subtitle, actions, children }) => (
  <Box
    sx={{
      flex: 1,
      color: "var(--fg)",
      backgroundImage:
        "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(245,158,11,.08), transparent 70%)",
    }}
  >
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "flex-end", justifyContent: "space-between", mb: 4 }}>
        <Box>
          <Typography sx={{ fontFamily: "var(--mono)", fontSize: "0.72rem", color: "var(--amber)", letterSpacing: 1.2 }}>
            {eyebrow}
          </Typography>
          <Typography
            component="h1"
            sx={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: { xs: "1.9rem", md: "2.5rem" }, letterSpacing: "-0.03em", lineHeight: 1.1, mt: 0.5 }}
          >
            {title}
          </Typography>
          {subtitle && <Typography sx={{ color: "var(--muted)", mt: 1 }}>{subtitle}</Typography>}
        </Box>
        {actions}
      </Box>
      {children}
    </Container>
  </Box>
);
