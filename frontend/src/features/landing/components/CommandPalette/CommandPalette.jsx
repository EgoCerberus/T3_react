import { useEffect, useMemo, useRef, useState } from "react";
import {
  SearchRounded,
} from "@mui/icons-material";
import { Box, Dialog, Stack, Typography } from "@mui/material";
import { TYPE_META, isValidUrl } from "../../data/typeMeta";

const score = (item, q) => {
  const t = item.title.toLowerCase();
  if (t.startsWith(q)) return 4;
  if (t.includes(q)) return 3;
  if ((item.tag || "").toLowerCase().includes(q)) return 2;
  if ((item.summary || "").toLowerCase().includes(q)) return 1;
  if (item.value.toLowerCase().includes(q)) return 0.5;
  return 0;
};

export const CommandPalette = ({ open, onClose, items, onRun }) => {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 8);
    return items
      .map((i) => ({ i, s: score(i, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8)
      .map((x) => x.i);
  }, [items, query]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-idx="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const run = (item) => {
    if (!item) return;
    onRun(item);
    onClose();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      TransitionProps={{
        onExited: () => {
          setQuery("");
          setActive(0);
        },
      }}
      slotProps={{
        backdrop: { sx: { backdropFilter: "blur(6px)", bgcolor: "rgba(0,0,0,.6)" } },
      }}
      PaperProps={{
        sx: {
          alignSelf: "flex-start",
          mt: { xs: 6, sm: 12 },
          bgcolor: "#0A0F18",
          backgroundImage: "none",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 3,
          boxShadow: "0 40px 100px -20px rgba(0,0,0,.9), 0 0 60px -20px rgba(245,158,11,.3)",
          overflow: "hidden",
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{ px: 2, py: 1.5, borderBottom: "1px solid var(--line)" }}
      >
        <SearchRounded sx={{ color: "var(--amber)" }} />
        <Box
          component="input"
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Busca un prompt, link o tool…"
          aria-label="Buscar en la biblioteca"
          sx={{
            flex: 1,
            bgcolor: "transparent",
            border: 0,
            outline: 0,
            color: "var(--fg)",
            fontFamily: "var(--mono)",
            fontSize: "0.95rem",
            "&::placeholder": { color: "var(--muted)" },
          }}
        />
        <Box
          component="kbd"
          sx={{
            fontFamily: "var(--mono)",
            fontSize: "0.65rem",
            px: 0.8,
            py: 0.2,
            borderRadius: 1,
            border: "1px solid rgba(255,255,255,0.18)",
            color: "var(--muted)",
          }}
        >
          ESC
        </Box>
      </Stack>

      <Box ref={listRef} role="listbox" sx={{ maxHeight: 360, overflowY: "auto", p: 0.75 }}>
        {results.length === 0 && (
          <Typography
            sx={{ p: 3, textAlign: "center", color: "var(--muted)", fontFamily: "var(--mono)", fontSize: "0.85rem" }}
          >
            sin resultados para “{query}”
          </Typography>
        )}
        {results.map((item, idx) => {
          const meta = TYPE_META[item.type];
          const isActive = idx === active;
          const action = isValidUrl(item.value)
            ? item.type === "TOOL"
              ? "descargar ↵"
              : "abrir ↵"
            : "copiar ↵";
          return (
            <Stack
              key={item.id}
              data-idx={idx}
              role="option"
              aria-selected={isActive}
              direction="row"
              alignItems="center"
              spacing={1.5}
              onMouseMove={() => setActive(idx)}
              onClick={() => run(item)}
              sx={{
                px: 1.25,
                py: 1,
                borderRadius: 2,
                cursor: "pointer",
                bgcolor: isActive ? "rgba(255,255,255,0.06)" : "transparent",
              }}
            >
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 1.5,
                  bgcolor: `rgba(${meta.rgb}, 0.14)`,
                  color: meta.color,
                }}
              >
                <meta.Icon sx={{ fontSize: 17 }} />
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  noWrap
                  sx={{ fontWeight: 600, fontSize: "0.9rem" }}
                >
                  {item.title}
                </Typography>
                <Typography
                  noWrap
                  sx={{ fontSize: "0.75rem", color: "var(--muted)" }}
                >
                  {item.summary}
                </Typography>
              </Box>
              <Typography
                sx={{
                  fontFamily: "var(--mono)",
                  fontSize: "0.66rem",
                  color: isActive ? meta.color : "var(--muted)",
                  flexShrink: 0,
                }}
              >
                {isActive ? action : `#${item.tag}`}
              </Typography>
            </Stack>
          );
        })}
      </Box>

      <Stack
        direction="row"
        spacing={2}
        sx={{
          px: 2,
          py: 1,
          borderTop: "1px solid var(--line)",
          fontFamily: "var(--mono)",
          fontSize: "0.66rem",
          color: "var(--muted)",
        }}
      >
        <span>↑↓ navegar</span>
        <span>↵ ejecutar</span>
        <span>esc cerrar</span>
      </Stack>
    </Dialog>
  );
};
