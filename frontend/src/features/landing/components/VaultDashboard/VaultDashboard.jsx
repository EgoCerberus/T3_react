import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AddRounded,
  BookmarkRounded,
  BookmarkBorderRounded,
  SearchRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Collapse,
  Container,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "../../auth/useAuth";
import { INITIAL_ITEMS } from "../../data/catalog";
import { TYPE_META, isValidUrl } from "../../data/typeMeta";
import { ResourceCard } from "../ResourceCard/ResourceCard";
import { VaultHero } from "../VaultHero/VaultHero";
import { CommandPalette } from "../CommandPalette/CommandPalette";

// v4: el catálogo base creció, así que se invalida la caché antigua.
const STORAGE_KEY = "devvault_catalog_v4";
const FAVS_KEY = "devvault_favs_v1";

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#05080D",
    borderRadius: 2,
    color: "#F1F5F9",
    fontFamily: "var(--mono)",
    fontSize: "0.85rem",
    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.12)" },
    "&:hover fieldset": { borderColor: "rgba(245, 158, 11, 0.5)" },
    "&.Mui-focused fieldset": { borderColor: "#F59E0B" },
  },
  "& .MuiInputLabel-root": { color: "#8B98AD" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#F59E0B" },
};

const readJson = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignorar y usar el valor por defecto
  }
  return fallback;
};

const Chip = ({ active, color = "#F59E0B", onClick, children, count }) => (
  <Box
    component="button"
    type="button"
    onClick={onClick}
    aria-pressed={active}
    sx={{
      all: "unset",
      cursor: "pointer",
      flexShrink: 0,
      display: "inline-flex",
      alignItems: "center",
      gap: 0.7,
      px: 1.4,
      py: 0.55,
      borderRadius: 99,
      fontFamily: "var(--mono)",
      fontSize: "0.74rem",
      color: active ? "#06080D" : "#C3CCDA",
      bgcolor: active ? color : "rgba(255,255,255,0.04)",
      border: `1px solid ${active ? color : "var(--line)"}`,
      fontWeight: active ? 700 : 400,
      transition: "all .15s",
      "&:hover": { borderColor: color },
      "&:focus-visible": { outline: `2px solid ${color}`, outlineOffset: 2 },
    }}
  >
    {children}
    {count != null && (
      <Box component="span" sx={{ opacity: 0.6, fontSize: "0.66rem" }}>
        {count}
      </Box>
    )}
  </Box>
);

export const VaultDashboard = ({
  filterType = "ALL",
  onFilterChange,
  onNavigate,
  resetSignal = 0,
  paletteSignal = 0,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState(() => {
    const saved = readJson(STORAGE_KEY, null);
    return saved && saved.length > 0 ? saved : INITIAL_ITEMS;
  });
  const [favs, setFavs] = useState(() => new Set(readJson(FAVS_KEY, [])));

  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("ALL");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [sort, setSort] = useState("recent");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [type, setType] = useState("PROMPT");
  const [tag, setTag] = useState("");
  const [summary, setSummary] = useState("");
  const [value, setValue] = useState("");
  const [formError, setFormError] = useState("");

  const [notice, setNotice] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVS_KEY, JSON.stringify([...favs]));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [favs]);

  useEffect(() => {
    if (resetSignal > 0 && isAdmin) {
      setItems(INITIAL_ITEMS);
      setNotice("Catálogo base restaurado.");
    }
  }, [resetSignal, isAdmin]);

  useEffect(() => {
    if (paletteSignal > 0) setPaletteOpen(true);
  }, [paletteSignal]);

  // Atajos globales: Ctrl/Cmd+K abre la paleta, "/" enfoca el buscador.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }
      const t = e.target;
      const typing =
        t instanceof HTMLElement &&
        (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (e.key === "/" && !typing && !paletteOpen) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paletteOpen]);

  const stats = useMemo(
    () => ({
      total: items.length,
      PROMPT: items.filter((i) => i.type === "PROMPT").length,
      LINK: items.filter((i) => i.type === "LINK").length,
      TOOL: items.filter((i) => i.type === "TOOL").length,
    }),
    [items],
  );

  const itemsOfType = useMemo(
    () => items.filter((i) => filterType === "ALL" || i.type === filterType),
    [items, filterType],
  );

  const tags = useMemo(() => {
    const map = new Map();
    itemsOfType.forEach((i) => {
      if (i.tag) map.set(i.tag, (map.get(i.tag) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [itemsOfType]);

  // Si el tag elegido ya no existe en este tipo, volvemos a "todos".
  const activeTag = tags.some(([t]) => t === tagFilter) ? tagFilter : "ALL";

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = itemsOfType.filter((item) => {
      if (activeTag !== "ALL" && item.tag !== activeTag) return false;
      if (onlyFavs && !favs.has(item.id)) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        (item.summary || "").toLowerCase().includes(query) ||
        item.value.toLowerCase().includes(query) ||
        (item.tag || "").toLowerCase().includes(query)
      );
    });
    if (sort === "az") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, "es"));
    }
    return list;
  }, [itemsOfType, activeTag, onlyFavs, favs, search, sort]);

  const handleCopy = useCallback(
    async (item) => {
      if (!user) {
        setNotice("Inicia sesión para copiar recursos.");
        onNavigate("/login");
        return;
      }
      try {
        await navigator.clipboard.writeText(item.value);
        setCopiedId(item.id);
        setNotice(`Copiado: ${item.title}`);
        setTimeout(() => {
          setCopiedId((prev) => (prev === item.id ? null : prev));
        }, 1600);
      } catch {
        setNotice("No se pudo copiar.");
      }
    },
    [user, onNavigate],
  );

  const handleRunFromPalette = (item) => {
    if (isValidUrl(item.value)) {
      window.open(item.value, "_blank", "noopener,noreferrer");
    } else {
      handleCopy(item);
    }
  };

  const toggleFav = (id) =>
    setFavs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!title.trim() || !value.trim()) {
      setFormError("Indica el nombre y el contenido (prompt o URL).");
      return;
    }
    if (type !== "PROMPT" && !isValidUrl(value.trim())) {
      setFormError("Para LINK y TOOL el contenido debe ser una URL http(s).");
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
    setFormError("");
    setNotice("Recurso añadido al catálogo.");
  };

  const handleDelete = (id) => {
    if (!isAdmin) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    setFavs((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setNotice("Recurso eliminado.");
  };

  const clearAll = () => {
    onFilterChange?.("ALL");
    setSearch("");
    setTagFilter("ALL");
    setOnlyFavs(false);
  };

  const typeLabel = filterType === "ALL" ? "recursos" : TYPE_META[filterType].plural.toLowerCase();

  return (
    <Box sx={{ flex: 1, color: "var(--fg)" }}>
      <VaultHero
        stats={stats}
        filterType={filterType}
        onFilterChange={(t) => {
          onFilterChange?.(t);
          document.getElementById("biblioteca")?.scrollIntoView({ behavior: "smooth" });
        }}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <Container maxWidth="lg" id="biblioteca" sx={{ py: { xs: 4, md: 6 }, scrollMarginTop: 72 }}>
        {/* Barra de búsqueda y controles */}
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          alignItems={{ md: "center" }}
          sx={{ mb: 2 }}
        >
          <Box sx={{ position: "relative", flex: 1 }}>
            <SearchRounded
              sx={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--muted)",
                fontSize: 20,
              }}
            />
            <Box
              component="input"
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar la biblioteca…"
              aria-label="Filtrar la biblioteca"
              sx={{
                width: "100%",
                py: 1.5,
                pl: 5.5,
                pr: 8,
                borderRadius: 2.5,
                border: "1px solid var(--line)",
                bgcolor: "#0A0F18",
                color: "var(--fg)",
                fontFamily: "var(--mono)",
                fontSize: "0.9rem",
                outline: 0,
                transition: "border-color .15s, box-shadow .15s",
                "&::placeholder": { color: "var(--muted)" },
                "&:focus": {
                  borderColor: "var(--amber)",
                  boxShadow: "0 0 0 3px rgba(245,158,11,.15)",
                },
              }}
            />
            <Box
              component={search ? "button" : "kbd"}
              type={search ? "button" : undefined}
              onClick={search ? () => setSearch("") : undefined}
              sx={{
                position: "absolute",
                right: 12,
                top: "50%",
                transform: "translateY(-50%)",
                cursor: search ? "pointer" : "default",
                bgcolor: "transparent",
                fontFamily: "var(--mono)",
                fontSize: "0.68rem",
                px: 0.9,
                py: 0.2,
                borderRadius: 1,
                border: "1px solid rgba(255,255,255,0.18)",
                color: search ? "var(--amber)" : "var(--muted)",
              }}
            >
              {search ? "LIMPIAR" : "/"}
            </Box>
          </Box>

          <Stack direction="row" spacing={1.5}>
            <Chip
              active={onlyFavs}
              onClick={() => setOnlyFavs((v) => !v)}
              color="#F59E0B"
              count={favs.size}
            >
              {onlyFavs ? (
                <BookmarkRounded sx={{ fontSize: 15 }} />
              ) : (
                <BookmarkBorderRounded sx={{ fontSize: 15 }} />
              )}
              Guardados
            </Chip>
            <TextField
              select
              size="small"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Ordenar"
              sx={{ ...fieldSx, minWidth: 130 }}
            >
              <MenuItem value="recent">Orden: base</MenuItem>
              <MenuItem value="az">Orden: A → Z</MenuItem>
            </TextField>
          </Stack>
        </Stack>

        {/* Categorías */}
        <Stack
          direction="row"
          spacing={1}
          sx={{ overflowX: "auto", pb: 1.25, mb: 1.5 }}
          aria-label="Categorías"
        >
          <Chip active={activeTag === "ALL"} onClick={() => setTagFilter("ALL")} count={itemsOfType.length}>
            todas
          </Chip>
          {tags.map(([t, n]) => (
            <Chip key={t} active={activeTag === t} onClick={() => setTagFilter(t)} count={n}>
              #{t}
            </Chip>
          ))}
        </Stack>

        <Typography
          aria-live="polite"
          sx={{ fontFamily: "var(--mono)", fontSize: "0.74rem", color: "var(--muted)", mb: 2.5 }}
        >
          <Box component="span" sx={{ color: "var(--green)" }}>$</Box> mostrando{" "}
          <b style={{ color: "#E2E8F0" }}>{visibleItems.length}</b> de {typeLabel}
          {activeTag !== "ALL" && ` · #${activeTag}`}
          {search && ` · "${search}"`}
        </Typography>

        {/* Panel admin */}
        {isAdmin && (
          <Box
            sx={{
              mb: 3,
              borderRadius: 3,
              border: "1px dashed rgba(245,158,11,0.4)",
              bgcolor: "rgba(245,158,11,0.04)",
            }}
          >
            <Box
              component="button"
              type="button"
              onClick={() => setAdminOpen((o) => !o)}
              aria-expanded={adminOpen}
              sx={{
                all: "unset",
                cursor: "pointer",
                boxSizing: "border-box",
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 2,
                py: 1.5,
                fontFamily: "var(--mono)",
                fontSize: "0.78rem",
                color: "var(--amber)",
                fontWeight: 700,
              }}
            >
              <AddRounded fontSize="small" />
              AÑADIR RECURSO (ADMIN)
              <Box component="span" sx={{ ml: "auto", opacity: 0.7 }}>
                {adminOpen ? "−" : "+"}
              </Box>
            </Box>
            <Collapse in={adminOpen}>
              <Box component="form" onSubmit={handleAdd} sx={{ p: 2, pt: 0.5 }}>
                {formError && (
                  <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setFormError("")}>
                    {formError}
                  </Alert>
                )}
                <Box
                  sx={{
                    display: "grid",
                    gap: 1.5,
                    gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr 1fr", md: "2fr 1fr 1fr" },
                  }}
                >
                  <TextField size="small" label="Nombre" value={title} onChange={(e) => setTitle(e.target.value)} sx={fieldSx} />
                  <TextField select size="small" label="Tipo" value={type} onChange={(e) => setType(e.target.value)} sx={fieldSx}>
                    <MenuItem value="PROMPT">Prompt</MenuItem>
                    <MenuItem value="LINK">Link</MenuItem>
                    <MenuItem value="TOOL">Tool</MenuItem>
                  </TextField>
                  <TextField size="small" label="Categoría" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Git, Web3…" sx={fieldSx} />
                  <TextField
                    size="small"
                    label="Descripción corta"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    sx={{ ...fieldSx, gridColumn: { sm: "1 / -1" } }}
                  />
                  <TextField
                    size="small"
                    multiline
                    minRows={type === "PROMPT" ? 4 : 1}
                    maxRows={10}
                    label={type === "PROMPT" ? "Prompt (usa {{variables}}) o URL" : "URL / Descarga"}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    sx={{ ...fieldSx, gridColumn: { sm: "1 / -1" } }}
                  />
                </Box>
                <Button
                  type="submit"
                  variant="contained"
                  disableElevation
                  sx={{ mt: 2, fontWeight: 700, bgcolor: "#F59E0B", color: "#06080D", "&:hover": { bgcolor: "#D97706" } }}
                >
                  Publicar en la biblioteca
                </Button>
              </Box>
            </Collapse>
          </Box>
        )}

        {/* Resultados */}
        {visibleItems.length === 0 ? (
          <Box
            sx={{
              p: { xs: 4, md: 7 },
              textAlign: "center",
              borderRadius: 3,
              border: "1px dashed var(--line)",
              bgcolor: "#0A0F18",
            }}
          >
            <Typography sx={{ fontFamily: "var(--mono)", color: "var(--amber)", mb: 1 }}>
              404 · recurso no encontrado
            </Typography>
            <Typography sx={{ color: "var(--muted)", mb: 2.5 }}>
              {onlyFavs && favs.size === 0
                ? "Aún no guardaste nada. Toca la estrella de cualquier tarjeta."
                : "Cambia el filtro o limpia la búsqueda."}
            </Typography>
            <Button
              variant="outlined"
              onClick={clearAll}
              sx={{ borderColor: "rgba(245,158,11,.5)", color: "#F59E0B" }}
            >
              Reiniciar filtros
            </Button>
          </Box>
        ) : (
          <Box
            sx={{
              display: "grid",
              gap: 2.25,
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(3, 1fr)",
              },
            }}
          >
            {visibleItems.map((item, idx) => (
              <ResourceCard
                key={item.id}
                item={item}
                index={idx}
                isFav={favs.has(item.id)}
                isCopied={copiedId === item.id}
                loggedIn={!!user}
                isAdmin={isAdmin}
                onCopy={handleCopy}
                onFav={toggleFav}
                onDelete={handleDelete}
              />
            ))}
          </Box>
        )}

        <Typography
          sx={{
            mt: 8,
            pt: 3,
            borderTop: "1px solid var(--line)",
            textAlign: "center",
            fontFamily: "var(--mono)",
            fontSize: "0.7rem",
            color: "var(--muted)",
          }}
        >
          DEVVAULT · hecho con React + MUI · <b>Ctrl K</b> buscar · <b>/</b> filtrar
        </Typography>
      </Container>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={items}
        onRun={handleRunFromPalette}
      />

      <Snackbar
        open={!!notice}
        autoHideDuration={2600}
        onClose={() => setNotice("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setNotice("")}
          sx={{ fontFamily: "var(--mono)", fontSize: "0.8rem", bgcolor: "#0F1724", border: "1px solid rgba(52,211,153,.4)", color: "#E2E8F0" }}
        >
          {notice}
        </Alert>
      </Snackbar>
    </Box>
  );
};
