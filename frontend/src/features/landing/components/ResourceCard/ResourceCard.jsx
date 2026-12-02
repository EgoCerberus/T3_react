import { useState } from "react";
import { Box, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import {
  CheckRounded,
  ContentCopyRounded,
  DeleteOutlineRounded,
  DownloadRounded,
  EditOutlined,
  LockOutlined,
  OpenInNewRounded,
  StarRounded,
  StarBorderRounded,
} from "@mui/icons-material";
import { TYPE_META, hostOf, isValidUrl } from "../../data/typeMeta";

const VAR_RE = /(\{\{[^}]+\}\})/g;
const IS_VAR = /^\{\{[^}]+\}\}$/;

const PromptBody = ({ text, color }) => {
  const [open, setOpen] = useState(false);
  const lines = text.split("\n").length;
  const vars = new Set(text.match(VAR_RE) || []).size;
  const long = lines > 7;

  return (
    <Box>
      <Box
        sx={{
          position: "relative",
          borderRadius: 2,
          bgcolor: "#05080D",
          border: "1px solid var(--line)",
          borderLeft: `2px solid ${color}`,
          overflow: "hidden",
        }}
      >
        <Box
          component="pre"
          sx={{
            m: 0,
            p: 1.5,
            fontFamily: "var(--mono)",
            fontSize: "0.74rem",
            lineHeight: 1.65,
            color: "#C3CCDA",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            maxHeight: open ? 520 : 150,
            overflow: "hidden",
            transition: "max-height .3s ease",
          }}
        >
          {text.split(VAR_RE).map((part, i) =>
            IS_VAR.test(part) ? (
              <Box
                key={i}
                component="span"
                sx={{
                  color: color,
                  bgcolor: "rgba(245, 158, 11, 0.12)",
                  px: 0.4,
                  borderRadius: 0.5,
                }}
              >
                {part}
              </Box>
            ) : (
              part
            ),
          )}
        </Box>
        {long && !open && (
          <Box
            sx={{
              position: "absolute",
              inset: "auto 0 0 0",
              height: 56,
              pointerEvents: "none",
              background: "linear-gradient(transparent, #05080D)",
            }}
          />
        )}
      </Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mt: 0.75 }}
      >
        <Typography
          sx={{
            fontFamily: "var(--mono)",
            fontSize: "0.68rem",
            color: "var(--muted)",
          }}
        >
          {lines} líneas · {vars} {vars === 1 ? "variable" : "variables"}
        </Typography>
        {long && (
          <Box
            component="button"
            type="button"
            onClick={() => setOpen((o) => !o)}
            sx={{
              all: "unset",
              cursor: "pointer",
              fontFamily: "var(--mono)",
              fontSize: "0.68rem",
              color,
              "&:hover": { textDecoration: "underline" },
              "&:focus-visible": { outline: `1px solid ${color}` },
            }}
          >
            {open ? "− ver menos" : "+ ver completo"}
          </Box>
        )}
      </Stack>
    </Box>
  );
};

const UrlBody = ({ url, meta }) => {
  const host = hostOf(url);

  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      sx={{
        p: 1.25,
        borderRadius: 2,
        bgcolor: "#05080D",
        border: "1px solid var(--line)",
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          flexShrink: 0,
          borderRadius: 1.5,
          display: "grid",
          placeItems: "center",
          bgcolor: `rgba(${meta.rgb}, 0.12)`,
          color: meta.color,
          fontFamily: "var(--mono)",
          fontWeight: 700,
          overflow: "hidden",
        }}
      >
        {host.replace(/^www\./, "").charAt(0).toUpperCase()}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: "var(--mono)",
            fontSize: "0.76rem",
            color: "#C3CCDA",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {host}
        </Typography>
        <Typography
          sx={{
            fontFamily: "var(--mono)",
            fontSize: "0.64rem",
            color: "var(--muted)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {url.replace(/^https?:\/\/(www\.)?/, "")}
        </Typography>
      </Box>
    </Stack>
  );
};

export const ResourceCard = ({
  item,
  index = 0,
  isFav,
  isCopied,
  loggedIn,
  isAdmin,
  onCopy,
  onFav,
  onEdit,
  onDelete,
}) => {
  const meta = TYPE_META[item.type] || TYPE_META.LINK;
  const asUrl = isValidUrl(item.value);
  const openLabel = item.type === "TOOL" ? "Descargar" : "Abrir";

  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <Box
      onMouseMove={handleMove}
      className="vv-rise"
      sx={{
        animationDelay: `${Math.min(index, 12) * 35}ms`,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        bgcolor: "#0A0F18",
        border: "1px solid var(--line)",
        overflow: "hidden",
        transition: "transform .2s ease, border-color .2s ease",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          background: `radial-gradient(380px circle at var(--mx, 50%) var(--my, -20%), rgba(${meta.rgb}, 0.14), transparent 60%)`,
          opacity: 0,
          transition: "opacity .25s ease",
          pointerEvents: "none",
        },
        "&:hover": {
          transform: "translateY(-3px)",
          borderColor: `rgba(${meta.rgb}, 0.45)`,
          "&::before": { opacity: 1 },
        },
      }}
    >
      <Stack spacing={1.5} sx={{ p: 2, position: "relative", flex: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.6,
                px: 1,
                py: 0.3,
                borderRadius: 99,
                bgcolor: `rgba(${meta.rgb}, 0.12)`,
                color: meta.color,
                fontFamily: "var(--mono)",
                fontSize: "0.66rem",
                fontWeight: 700,
                letterSpacing: 0.6,
              }}
            >
              <meta.Icon sx={{ fontSize: 13 }} />
              {meta.label}
            </Box>
            <Typography
              sx={{
                fontFamily: "var(--mono)",
                fontSize: "0.68rem",
                color: "var(--muted)",
              }}
            >
              #{item.tag}
            </Typography>
          </Stack>

          <Tooltip title={isFav ? "Quitar de guardados" : "Guardar"}>
            <IconButton
              size="small"
              onClick={() => onFav(item.id)}
              aria-pressed={isFav}
              aria-label={isFav ? "Quitar de guardados" : "Guardar"}
              sx={{ color: isFav ? "#F59E0B" : "var(--muted)" }}
            >
              {isFav ? (
                <StarRounded fontSize="small" />
              ) : (
                <StarBorderRounded fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        </Stack>

        <Box>
          <Typography
            component="h2"
            sx={{
              fontFamily: "var(--display)",
              fontWeight: 700,
              fontSize: "1.08rem",
              lineHeight: 1.25,
            }}
          >
            {item.title}
          </Typography>
          {item.summary && (
            <Typography
              sx={{ color: "var(--muted)", fontSize: "0.84rem", mt: 0.5 }}
            >
              {item.summary}
            </Typography>
          )}
        </Box>

        <Box>
          {asUrl ? (
            <UrlBody url={item.value} meta={meta} />
          ) : (
            <PromptBody text={item.value} color={meta.color} />
          )}
        </Box>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          position: "relative",
          px: 1.5,
          py: 1,
          borderTop: "1px solid var(--line)",
          bgcolor: "rgba(255,255,255,0.015)",
        }}
      >
        <Stack direction="row" spacing={0.75}>
          <Box
            component="button"
            type="button"
            onClick={() => onCopy(item)}
            sx={{
              all: "unset",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 0.7,
              px: 1.25,
              py: 0.6,
              borderRadius: 1.5,
              fontSize: "0.78rem",
              fontWeight: 700,
              color: isCopied ? "#06080D" : meta.color,
              bgcolor: isCopied ? "#34D399" : `rgba(${meta.rgb}, 0.1)`,
              transition: "background .15s",
              "&:hover": {
                bgcolor: isCopied ? "#34D399" : `rgba(${meta.rgb}, 0.2)`,
              },
              "&:focus-visible": { outline: `2px solid ${meta.color}` },
            }}
          >
            {isCopied ? (
              <CheckRounded sx={{ fontSize: 15 }} />
            ) : loggedIn ? (
              <ContentCopyRounded sx={{ fontSize: 14 }} />
            ) : (
              <LockOutlined sx={{ fontSize: 14 }} />
            )}
            {isCopied ? "Copiado" : loggedIn ? "Copiar" : "Copiar · login"}
          </Box>

          {asUrl && (
            <Box
              component="a"
              href={item.value}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${openLabel} ${item.title} (se abre en otra pestaña)`}
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.6,
                px: 1.25,
                py: 0.6,
                borderRadius: 1.5,
                fontSize: "0.78rem",
                fontWeight: 600,
                color: "#C3CCDA",
                textDecoration: "none",
                "&:hover": { bgcolor: "rgba(255,255,255,0.07)" },
                "&:focus-visible": { outline: "2px solid #C3CCDA" },
              }}
            >
              {item.type === "TOOL" ? (
                <DownloadRounded sx={{ fontSize: 15 }} />
              ) : (
                <OpenInNewRounded sx={{ fontSize: 14 }} />
              )}
              {openLabel}
            </Box>
          )}
        </Stack>

        {isAdmin && (
          <Stack direction="row">
            {onEdit && (
              <Tooltip title="Editar">
                <IconButton
                  size="small"
                  aria-label="Editar recurso"
                  onClick={() => onEdit(item)}
                  sx={{ color: "var(--muted)" }}
                >
                  <EditOutlined fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title="Eliminar">
              <IconButton
                size="small"
                aria-label="Eliminar recurso"
                onClick={() => onDelete(item)}
                sx={{ color: "#F87171" }}
              >
                <DeleteOutlineRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        )}
      </Stack>
    </Box>
  );
};
