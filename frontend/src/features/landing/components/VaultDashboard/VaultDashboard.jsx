import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import { AddRounded, BookmarkRounded, BookmarkBorderRounded, SearchRounded } from "@mui/icons-material";
import { useAuth } from "../../auth/useAuth";
import { useCatalog } from "../../catalog/useCatalog";
import { TYPE_META, isValidUrl } from "../../data/typeMeta";
import { useResourceActions } from "../../ui/useResourceActions";
import { ResourceCard } from "../ResourceCard/ResourceCard";
import { VaultHero } from "../VaultHero/VaultHero";

const CommandPalette = lazy(() =>
  import("../CommandPalette/CommandPalette").then((m) => ({ default: m.CommandPalette })),
);
const ItemFormDialog = lazy(() => import("../../ui/ItemForm").then((m) => ({ default: m.ItemFormDialog })));
const ConfirmDialog = lazy(() => import("../../ui/ConfirmDialog").then((m) => ({ default: m.ConfirmDialog })));

const PAGE_SIZE = 9;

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
      <Box component="span" sx={{ opacity: active ? 0.85 : 0.75, fontSize: "0.66rem" }}>
        {count}
      </Box>
    )}
  </Box>
);

export const VaultDashboard = ({
  filterType = "ALL",
  onFilterChange,
  onNavigate,
  paletteSignal = 0,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { items, status, error, loadItems, favIds, addItem, updateItem, removeItem } = useCatalog();
  const { copiedId, handleCopy, handleFav, notify, toast } = useResourceActions(onNavigate);

  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("ALL");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [sort, setSort] = useState("recent");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  // Diálogos del admin
  const [formState, setFormState] = useState({ open: false, item: null });
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const searchRef = useRef(null);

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
      if (onlyFavs && !favIds.has(item.id)) return false;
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
  }, [itemsOfType, activeTag, onlyFavs, favIds, search, sort]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [filterType, activeTag, onlyFavs, search, sort]);

  const savedCount = useMemo(() => items.filter((i) => favIds.has(i.id)).length, [items, favIds]);

  const handleRunFromPalette = (item) => {
    if (isValidUrl(item.value)) {
      window.open(item.value, "_blank", "noopener,noreferrer");
    } else {
      handleCopy(item);
    }
  };

  const handleSaveItem = async (data) => {
    const editing = formState.item;
    const r = editing ? await updateItem(editing.id, data) : await addItem(data);
    if (r.ok) {
      notify(editing ? "Recurso actualizado." : "Recurso añadido a la biblioteca.");
      if (editing) setFormState({ open: false, item: null });
    }
    return r;
  };

  const confirmDelete = async () => {
    setDeleting(true);
    const r = await removeItem(toDelete.id);
    setDeleting(false);
    notify(r.ok ? "Recurso eliminado." : r.error, r.ok ? "success" : "error");
    setToDelete(null);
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
        {status === "loading" && (
          <Stack alignItems="center" spacing={2} sx={{ py: 10, textAlign: "center" }}>
            <CircularProgress sx={{ color: "var(--amber)" }} />
            <Typography sx={{ fontFamily: "var(--mono)", fontSize: "0.85rem", color: "#C3CCDA" }}>
              Conectando con el servidor…
            </Typography>
            <Typography sx={{ fontSize: "0.8rem", color: "var(--muted)", maxWidth: 380 }}>
              La primera vez después de un rato sin uso puede tardar hasta un minuto en despertar.
            </Typography>
          </Stack>
        )}

        {status === "error" && (
          <Box
            sx={{
              p: { xs: 4, md: 7 },
              textAlign: "center",
              borderRadius: 3,
              border: "1px dashed rgba(248,113,113,.5)",
              bgcolor: "#0A0F18",
            }}
          >
            <Typography sx={{ fontFamily: "var(--mono)", color: "#F87171", mb: 1 }}>
              500 · no se pudo cargar la biblioteca
            </Typography>
            <Typography sx={{ color: "var(--muted)", mb: 2.5 }}>{error}</Typography>
            <Button variant="outlined" onClick={loadItems} sx={{ borderColor: "rgba(245,158,11,.5)", color: "#F59E0B" }}>
              Reintentar
            </Button>
          </Box>
        )}

        {status === "ready" && (
          <>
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

              <Stack direction="row" spacing={1.5} alignItems="center">
                <Chip
                  active={onlyFavs}
                  onClick={() => {
                    if (!user) {
                      notify("Inicia sesión para ver tus guardados.", "info");
                      onNavigate("/login");
                      return;
                    }
                    setOnlyFavs((v) => !v);
                  }}
                  color="#F59E0B"
                  count={user ? savedCount : null}
                >
                  {onlyFavs ? (
                    <BookmarkRounded sx={{ fontSize: 15 }} />
                  ) : (
                    <BookmarkBorderRounded sx={{ fontSize: 15 }} />
                  )}
                  Guardados
                </Chip>
                <Box
                  component="select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Ordenar recursos"
                  sx={{
                    py: 0.9,
                    px: 1.25,
                    borderRadius: 2,
                    border: "1px solid var(--line)",
                    bgcolor: "#0A0F18",
                    color: "var(--fg)",
                    fontFamily: "var(--mono)",
                    fontSize: "0.76rem",
                    cursor: "pointer",
                    "&:focus-visible": { outline: "2px solid var(--amber)" },
                  }}
                >
                  <option value="recent">Orden: recientes</option>
                  <option value="az">Orden: A → Z</option>
                </Box>
                {isAdmin && (
                  <Button
                    onClick={() => setFormState({ open: true, item: null })}
                    startIcon={<AddRounded />}
                    variant="contained"
                    disableElevation
                    sx={{ fontWeight: 700, bgcolor: "#F59E0B", color: "#06080D", whiteSpace: "nowrap", "&:hover": { bgcolor: "#D97706" } }}
                  >
                    Nuevo
                  </Button>
                )}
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
                  {onlyFavs && savedCount === 0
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
                {visibleItems.slice(0, limit).map((item, idx) => (
                  <ResourceCard
                    key={item.id}
                    item={item}
                    index={idx}
                    isFav={favIds.has(item.id)}
                    isCopied={copiedId === item.id}
                    loggedIn={!!user}
                    isAdmin={isAdmin}
                    onCopy={handleCopy}
                    onFav={handleFav}
                    onEdit={(it) => setFormState({ open: true, item: it })}
                    onDelete={setToDelete}
                  />
                ))}
              </Box>
            )}

            {visibleItems.length > limit && (
              <Stack alignItems="center" sx={{ mt: 4 }}>
                <Button
                  variant="outlined"
                  onClick={() => setLimit((l) => l + PAGE_SIZE)}
                  sx={{ borderColor: "rgba(245,158,11,.5)", color: "#F59E0B", fontFamily: "var(--mono)" }}
                >
                  Mostrar más ({visibleItems.length - limit} restantes)
                </Button>
              </Stack>
            )}
          </>
        )}

        <Typography
          component="footer"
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

      <Suspense fallback={null}>
      {paletteOpen && (
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={items}
        onRun={handleRunFromPalette}
      />
      )}

      {isAdmin && (<>
      <ItemFormDialog
        open={formState.open}
        onClose={() => setFormState({ open: false, item: null })}
        title={formState.item ? "Editar recurso" : "Nuevo recurso"}
        initial={formState.item}
        submitLabel={formState.item ? "Guardar cambios" : "Publicar en la biblioteca"}
        onSubmit={handleSaveItem}
      />

      <ConfirmDialog
        open={!!toDelete}
        danger
        busy={deleting}
        title="¿Eliminar este recurso?"
        text={toDelete ? `“${toDelete.title}” se borrará para todos los usuarios. Esta acción no se puede deshacer.` : ""}
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
      </>)}
      </Suspense>

      {toast}
    </Box>
  );
}
