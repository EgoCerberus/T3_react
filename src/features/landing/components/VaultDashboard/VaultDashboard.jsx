import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "../../auth/useAuth";

const STORAGE_KEY = "devvault_catalog_v3";

const INITIAL_ITEMS = [
  {
    id: 1,
    title: "Awesome ChatGPT Prompts",
    type: "PROMPT",
    tag: "Biblioteca",
    summary: "Prompts listos para código, refactorización y roles dev.",
    value: "https://github.com/f/awesome-chatgpt-prompts",
  },
  {
    id: 2,
    title: "PromptBase",
    type: "PROMPT",
    tag: "Directorio",
    summary: "Catálogo de prompts especializados por tarea.",
    value: "https://promptbase.com/",
  },
  {
    id: 3,
    title: "W3Schools",
    type: "LINK",
    tag: "Web",
    summary: "Guías rápidas y ejemplos interactivos de desarrollo web.",
    value: "https://www.w3schools.com/",
  },
  {
    id: 4,
    title: "MDN Web Docs (Español)",
    type: "LINK",
    tag: "Español",
    summary: "Referencia web en español de HTML, CSS y JavaScript.",
    value: "https://developer.mozilla.org/es/",
  },
  {
    id: 5,
    title: "Visual Studio Code",
    type: "TOOL",
    tag: "Descargar",
    summary: "Descarga oficial del editor VS Code para tu sistema.",
    value: "https://code.visualstudio.com/download",
  },
  {
    id: 6,
    title: "Docker Desktop",
    type: "TOOL",
    tag: "Descargar",
    summary: "Descarga oficial para correr contenedores localmente.",
    value: "https://www.docker.com/products/docker-desktop/",
  },
];

const TYPE_META = {
  PROMPT: { label: "PROMPTS", color: "warning" },
  LINK: { label: "LINKS", color: "info" },
  TOOL: { label: "TOOLS", color: "success" },
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#090D16",
    borderRadius: 1.5,
    color: "#F8FAFC",
    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.12)" },
    "&:hover fieldset": { borderColor: "rgba(245, 158, 11, 0.5)" },
    "&.Mui-focused fieldset": { borderColor: "#F59E0B" },
  },
  "& .MuiInputLabel-root": { color: "#94A3B8" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#F59E0B" },
};

export const VaultDashboard = ({
  filterType = "ALL",
  onFilterChange,
  onNavigate,
  resetSignal = 0,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback a catálogo inicial
    }
    return INITIAL_ITEMS;
  });

  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("PROMPT");
  const [tag, setTag] = useState("Biblioteca");
  const [summary, setSummary] = useState("");
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [items]);

  useEffect(() => {
    if (resetSignal > 0 && isAdmin) {
      setItems(INITIAL_ITEMS);
      setNotice("Catálogo base restaurado.");
    }
  }, [resetSignal, isAdmin]);

  const stats = useMemo(
    () => ({
      total: items.length,
      prompts: items.filter((i) => i.type === "PROMPT").length,
      links: items.filter((i) => i.type === "LINK").length,
      tools: items.filter((i) => i.type === "TOOL").length,
    }),
    [items],
  );

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType = filterType === "ALL" || item.type === filterType;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        (item.summary && item.summary.toLowerCase().includes(query)) ||
        item.value.toLowerCase().includes(query) ||
        (item.tag && item.tag.toLowerCase().includes(query));
      return matchesType && matchesQuery;
    });
  }, [items, filterType, search]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!title.trim() || !value.trim()) {
      setNotice("Indica nombre y enlace o descarga.");
      return;
    }

    const newItem = {
      id: Date.now(),
      title: title.trim(),
      type,
      tag: tag.trim() || "Recurso",
      summary: summary.trim() || "Recurso útil para desarrollo.",
      value: value.trim(),
    };

    setItems((prev) => [newItem, ...prev]);
    setTitle("");
    setSummary("");
    setValue("");
    setNotice("Recurso añadido al catálogo.");
  };

  const handleCopy = async (item) => {
    if (!user) {
      onNavigate("/login");
      return;
    }
    try {
      await navigator.clipboard.writeText(item.value);
      setCopiedId(item.id);
      setNotice(`Copiado: ${item.title}`);
      setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1500);
    } catch {
      setNotice("No se pudo copiar.");
    }
  };

  const handleDelete = (id) => {
    if (!isAdmin) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    setNotice("Recurso eliminado.");
  };

  const isValidUrl = (str) => {
    try {
      const url = new URL(str);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };

  return (
    <Box
      sx={{
        flex: 1,
        bgcolor: "#07090F",
        color: "#F8FAFC",
        backgroundImage:
          "radial-gradient(circle at 80% 0%, rgba(245, 158, 11, 0.06), transparent 45%)",
      }}
    >
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "flex-end" }}
          spacing={2}
          mb={3.5}
        >
          <Box>
            <Typography
              variant="caption"
              sx={{
                fontFamily: "monospace",
                color: "#F59E0B",
                letterSpacing: 1.2,
              }}
            >
              CATALOG // PROMPTS, LINKS & TOOLS
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ mt: 0.4 }}>
              Recursos listos para usar
            </Typography>
            <Typography variant="body2" sx={{ color: "#94A3B8", mt: 0.4 }}>
              Bibliotecas de prompts, sitios útiles y descargas de programas.
            </Typography>
          </Box>

          <TextField
            size="small"
            placeholder="Buscar prompt, sitio o descarga..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ ...fieldSx, minWidth: { xs: "100%", sm: 300 } }}
            InputProps={{
              endAdornment: search ? (
                <InputAdornment position="end">
                  <Button
                    size="small"
                    onClick={() => setSearch("")}
                    sx={{
                      color: "#F59E0B",
                      fontFamily: "monospace",
                      fontSize: "0.72rem",
                    }}
                  >
                    CLEAR
                  </Button>
                </InputAdornment>
              ) : null,
            }}
          />
        </Stack>

        <Grid container spacing={2} mb={4}>
          <Grid item xs={6} sm={3}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: "#0E131F",
                borderColor: "rgba(255, 255, 255, 0.08)",
                borderRadius: 2,
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontFamily: "monospace", color: "#94A3B8" }}
              >
                TOTAL
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                {stats.total}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: "#0E131F",
                borderColor: "rgba(255, 255, 255, 0.08)",
                borderRadius: 2,
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontFamily: "monospace", color: "#94A3B8" }}
              >
                PROMPTS
              </Typography>
              <Typography
                variant="h5"
                fontWeight={700}
                sx={{ mt: 0.5, color: "#F59E0B" }}
              >
                {stats.prompts}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: "#0E131F",
                borderColor: "rgba(255, 255, 255, 0.08)",
                borderRadius: 2,
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontFamily: "monospace", color: "#94A3B8" }}
              >
                LINKS
              </Typography>
              <Typography
                variant="h5"
                fontWeight={700}
                sx={{ mt: 0.5, color: "#38BDF8" }}
              >
                {stats.links}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: "#0E131F",
                borderColor: "rgba(255, 255, 255, 0.08)",
                borderRadius: 2,
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontFamily: "monospace", color: "#94A3B8" }}
              >
                TOOLS
              </Typography>
              <Typography
                variant="h5"
                fontWeight={700}
                sx={{ mt: 0.5, color: "#34D399" }}
              >
                {stats.tools}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {notice && (
          <Alert severity="info" onClose={() => setNotice("")} sx={{ mb: 3 }}>
            {notice}
          </Alert>
        )}

        {isAdmin && (
          <Card
            variant="outlined"
            sx={{
              p: 2.5,
              mb: 4,
              bgcolor: "#0E131F",
              borderColor: "rgba(255, 255, 255, 0.08)",
              borderRadius: 2,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontFamily: "monospace",
                color: "#F59E0B",
                display: "block",
                mb: 1.5,
              }}
            >
              + ADD RESOURCE (ADMIN)
            </Typography>
            <Box component="form" onSubmit={handleAdd}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={6} md={2.5}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Nombre"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={6} sm={3} md={1.8}>
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Tipo"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    sx={fieldSx}
                  >
                    <MenuItem value="PROMPT">Prompts</MenuItem>
                    <MenuItem value="LINK">Links</MenuItem>
                    <MenuItem value="TOOL">Tools</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={6} sm={3} md={1.7}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Categoría"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={2.5}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Uso breve"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    size="small"
                    fullWidth
                    label="URL / Descarga"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={1.5}>
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disableElevation
                    sx={{
                      py: 0.95,
                      fontWeight: 700,
                      bgcolor: "#F59E0B",
                      color: "#07090F",
                      "&:hover": { bgcolor: "#D97706" },
                    }}
                  >
                    Añadir
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Card>
        )}

        {visibleItems.length === 0 ? (
          <Paper
            variant="outlined"
            sx={{
              p: 4,
              textAlign: "center",
              bgcolor: "#0E131F",
              borderColor: "rgba(255, 255, 255, 0.08)",
              borderRadius: 2,
            }}
          >
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Sin resultados
            </Typography>
            <Typography variant="body2" sx={{ color: "#94A3B8", mb: 2 }}>
              Cambia el filtro o limpia la búsqueda.
            </Typography>
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                if (onFilterChange) onFilterChange("ALL");
                setSearch("");
              }}
              sx={{
                borderColor: "rgba(245, 158, 11, 0.45)",
                color: "#F59E0B",
              }}
            >
              Ver todo
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={2.5}>
            {visibleItems.map((item) => {
              const meta = TYPE_META[item.type] || {
                label: item.type,
                color: "default",
              };
              const canOpenLink = isValidUrl(item.value);
              const isCopied = copiedId === item.id;

              return (
                <Grid item xs={12} md={6} key={item.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      bgcolor: "#0E131F",
                      borderColor: "rgba(255, 255, 255, 0.08)",
                      borderRadius: 2,
                      transition: "border-color 0.2s ease",
                      "&:hover": {
                        borderColor: "rgba(245, 158, 11, 0.4)",
                      },
                    }}
                  >
                    <CardContent>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        spacing={1}
                        mb={1}
                      >
                        <Typography variant="subtitle1" fontWeight={700}>
                          {item.title}
                        </Typography>
                        <Stack direction="row" spacing={1}>
                          {item.tag && (
                            <Chip
                              label={item.tag}
                              size="small"
                              variant="outlined"
                              sx={{
                                fontFamily: "monospace",
                                fontSize: "0.7rem",
                                color: "#94A3B8",
                                borderColor: "rgba(255, 255, 255, 0.14)",
                              }}
                            />
                          )}
                          <Chip
                            label={meta.label}
                            size="small"
                            color={meta.color}
                            sx={{ fontFamily: "monospace", fontSize: "0.7rem" }}
                          />
                        </Stack>
                      </Stack>

                      {item.summary && (
                        <Typography
                          variant="body2"
                          sx={{ color: "#94A3B8", mb: 1.5 }}
                        >
                          {item.summary}
                        </Typography>
                      )}

                      <Box
                        sx={{
                          p: 1.25,
                          borderRadius: 1.5,
                          bgcolor: "#090D16",
                          border: "1px solid rgba(255, 255, 255, 0.06)",
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            color: "#CBD5E1",
                            fontFamily: "monospace",
                            fontSize: "0.78rem",
                            wordBreak: "break-all",
                          }}
                        >
                          {item.value}
                        </Typography>
                      </Box>
                    </CardContent>

                    <Box>
                      <Divider
                        sx={{ borderColor: "rgba(255, 255, 255, 0.07)" }}
                      />
                      <CardActions
                        sx={{ justifyContent: "space-between", px: 2 }}
                      >
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            onClick={() => handleCopy(item)}
                            sx={{
                              color: isCopied ? "#34D399" : "#F59E0B",
                              fontWeight: 600,
                            }}
                          >
                            {isCopied ? "Copiado ✓" : "Copiar"}
                          </Button>
                          {canOpenLink && (
                            <Button
                              size="small"
                              component="a"
                              href={item.value}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{ color: "#94A3B8" }}
                            >
                              {item.type === "TOOL" ? "Descargar ↗" : "Ir ↗"}
                            </Button>
                          )}
                        </Stack>

                        {isAdmin && (
                          <Button
                            size="small"
                            color="error"
                            onClick={() => handleDelete(item.id)}
                          >
                            Eliminar
                          </Button>
                        )}
                      </CardActions>
                    </Box>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>
    </Box>
  );
};
