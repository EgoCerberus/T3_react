import { useEffect, useRef, useState } from "react";
import {
  KeyboardArrowDownRounded,
} from "@mui/icons-material";
import { Box, Container, Stack, Typography } from "@mui/material";
import { TYPE_META } from "../../data/typeMeta";

const SCENES = [
  {
    cmd: 'vault search "code review"',
    out: [
      ["ok", "1 prompt  ·  Code review sin piedad"],
      ["dim", "4 links relacionados  ·  3 tools"],
    ],
  },
  {
    cmd: "vault copy prompt/rubber-duck",
    out: [
      ["ok", "copiado al portapapeles"],
      ["dim", "11 líneas  ·  4 variables {{ }}"],
    ],
  },
  {
    cmd: "vault install ollama",
    out: [
      ["ok", "abriendo ollama.com/download"],
      ["dim", "LLMs locales en 1 comando"],
    ],
  },
];

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const Terminal = () => {
  const [cmd, setCmd] = useState(() => (reduceMotion() ? SCENES[0].cmd : ""));
  const [out, setOut] = useState(() => (reduceMotion() ? SCENES[0].out : []));
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    if (reduceMotion()) {
      return () => {
        alive.current = false;
      };
    }

    (async () => {
      let i = 0;
      while (alive.current) {
        const scene = SCENES[i % SCENES.length];
        setOut([]);
        setCmd("");
        for (let c = 1; c <= scene.cmd.length; c++) {
          if (!alive.current) return;
          setCmd(scene.cmd.slice(0, c));
          await sleep(38 + Math.random() * 40);
        }
        await sleep(350);
        for (let l = 1; l <= scene.out.length; l++) {
          if (!alive.current) return;
          setOut(scene.out.slice(0, l));
          await sleep(320);
        }
        await sleep(2400);
        i++;
      }
    })();

    return () => {
      alive.current = false;
    };
  }, []);

  return (
    <Box
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        bgcolor: "rgba(8, 12, 19, 0.85)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow:
          "0 30px 80px -20px rgba(0,0,0,.8), 0 0 80px -30px rgba(245,158,11,.35)",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.8}
        sx={{ px: 1.75, py: 1.1, borderBottom: "1px solid var(--line)" }}
      >
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <Box
            key={c}
            sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: c }}
          />
        ))}
        <Typography
          sx={{
            ml: 1.5,
            fontFamily: "var(--mono)",
            fontSize: "0.7rem",
            color: "var(--muted)",
          }}
        >
          ~/devvault
        </Typography>
      </Stack>
      <Box
        sx={{
          p: 2.25,
          minHeight: 150,
          fontFamily: "var(--mono)",
          fontSize: { xs: "0.78rem", sm: "0.86rem" },
          lineHeight: 1.9,
        }}
      >
        <Box component="div" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
          <Box component="span" sx={{ color: "var(--green)" }}>
            ➜{" "}
          </Box>
          <Box component="span" sx={{ color: "var(--cyan)" }}>
            ~{" "}
          </Box>
          <Box component="span" sx={{ color: "#E2E8F0" }}>
            {cmd}
          </Box>
          <span className="vv-caret" />
        </Box>
        {out.map(([kind, text], i) => (
          <Box
            key={`${text}-${i}`}
            className="vv-rise"
            sx={{
              color: kind === "ok" ? "#C3CCDA" : "var(--muted)",
              wordBreak: "break-word",
            }}
          >
            <Box
              component="span"
              sx={{ color: kind === "ok" ? "var(--green)" : "var(--muted)" }}
            >
              {kind === "ok" ? "✔ " : "  "}
            </Box>
            {text}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

const useCountUp = (target) => {
  const [n, setN] = useState(() => (reduceMotion() ? target : 0));
  useEffect(() => {
    if (reduceMotion()) return;
    let raf;
    const start = performance.now();
    const dur = 900;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return n;
};

const Stat = ({ label, value, color, active, onClick }) => {
  const n = useCountUp(value);
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-pressed={active}
      sx={{
        all: "unset",
        cursor: "pointer",
        boxSizing: "border-box",
        flex: 1,
        minWidth: 0,
        px: 2,
        py: 1.4,
        borderRadius: 2.5,
        border: `1px solid ${active ? color : "var(--line)"}`,
        bgcolor: active ? `${color}14` : "rgba(255,255,255,0.025)",
        transition: "all .2s",
        "&:hover": { borderColor: color, transform: "translateY(-2px)" },
        "&:focus-visible": { outline: `2px solid ${color}` },
      }}
    >
      <Typography
        sx={{
          fontFamily: "var(--display)",
          fontWeight: 700,
          fontSize: { xs: "1.5rem", sm: "1.9rem" },
          lineHeight: 1,
          color,
        }}
      >
        {n}
      </Typography>
      <Typography
        sx={{
          mt: 0.6,
          fontFamily: "var(--mono)",
          fontSize: "0.66rem",
          letterSpacing: 1,
          color: "var(--muted)",
        }}
      >
        {label}
      </Typography>
    </Box>
  );
};

export const VaultHero = ({ stats, filterType, onFilterChange, onOpenPalette }) => {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        borderBottom: "1px solid var(--line)",
      }}
    >
      {/* Fondo: grilla + auroras */}
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 30%, #000 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 30%, #000 30%, transparent 75%)",
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          top: -160,
          right: "-8%",
          width: 520,
          height: 520,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(245,158,11,0.30), transparent 65%)",
          filter: "blur(30px)",
          animation: "vv-float 14s ease-in-out infinite",
          pointerEvents: "none",
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          bottom: -220,
          left: "-10%",
          width: 560,
          height: 560,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(34,211,238,0.16), transparent 65%)",
          filter: "blur(40px)",
          animation: "vv-float 18s ease-in-out infinite reverse",
          pointerEvents: "none",
        }}
      />

      <Container maxWidth="lg" sx={{ position: "relative", py: { xs: 5, md: 9 } }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.15fr 1fr" },
            gap: { xs: 4, md: 6 },
            alignItems: "center",
          }}
        >
          <Box>
            <Box
              className="vv-rise"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                px: 1.5,
                py: 0.5,
                borderRadius: 99,
                border: "1px solid rgba(245,158,11,0.35)",
                bgcolor: "rgba(245,158,11,0.08)",
                fontFamily: "var(--mono)",
                fontSize: "0.72rem",
                color: "var(--amber)",
              }}
            >
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  bgcolor: "var(--green)",
                  boxShadow: "0 0 10px var(--green)",
                }}
              />
              {stats.total} recursos · actualizado hoy
            </Box>

            <Typography
              component="h1"
              className="vv-rise"
              sx={{
                animationDelay: "80ms",
                mt: 2.5,
                fontFamily: "var(--display)",
                fontWeight: 700,
                fontSize: { xs: "2.45rem", sm: "3.4rem", md: "4rem" },
                lineHeight: 1.02,
                letterSpacing: "-0.035em",
              }}
            >
              Tu biblioteca de{" "}
              <Box
                component="span"
                sx={{
                  background:
                    "linear-gradient(100deg, #F59E0B 0%, #FDE68A 35%, #F59E0B 55%, #22D3EE 100%)",
                  backgroundSize: "200% auto",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  animation: "vv-sheen 6s linear infinite",
                }}
              >
                prompts, links & tools
              </Box>{" "}
              para devs.
            </Typography>

            <Typography
              className="vv-rise"
              sx={{
                animationDelay: "160ms",
                mt: 2.5,
                maxWidth: 520,
                color: "var(--muted)",
                fontSize: { xs: "1rem", sm: "1.1rem" },
                lineHeight: 1.6,
              }}
            >
              Deja de buscar en 20 pestañas. Prompts con variables listas para
              rellenar, documentación que sí se usa y las herramientas para
              montar tu entorno. Copia, pega y sigue construyendo.
            </Typography>

            <Stack
              direction="row"
              flexWrap="wrap"
              gap={1.5}
              className="vv-rise"
              sx={{ animationDelay: "240ms", mt: 3.5 }}
            >
              <Box
                component="a"
                href="#biblioteca"
                onClick={(e) => {
                  // Evita tocar el hash: la app usa hash para el routing.
                  e.preventDefault();
                  document
                    .getElementById("biblioteca")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.8,
                  px: 2.5,
                  py: 1.2,
                  borderRadius: 2,
                  bgcolor: "var(--amber)",
                  color: "#06080D",
                  fontWeight: 700,
                  textDecoration: "none",
                  boxShadow: "0 8px 30px -8px rgba(245,158,11,.7)",
                  transition: "transform .15s, box-shadow .15s",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 12px 36px -8px rgba(245,158,11,.9)",
                  },
                  "&:focus-visible": { outline: "2px solid #fff", outlineOffset: 2 },
                }}
              >
                Explorar biblioteca
                <KeyboardArrowDownRounded fontSize="small" />
              </Box>
              <Box
                component="button"
                type="button"
                onClick={onOpenPalette}
                sx={{
                  all: "unset",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1.2,
                  px: 2,
                  py: 1.2,
                  borderRadius: 2,
                  border: "1px solid rgba(255,255,255,0.14)",
                  color: "#E2E8F0",
                  fontWeight: 600,
                  transition: "border-color .15s, background .15s",
                  "&:hover": {
                    borderColor: "var(--amber)",
                    bgcolor: "rgba(245,158,11,.06)",
                  },
                  "&:focus-visible": { outline: "2px solid var(--amber)", outlineOffset: 2 },
                }}
              >
                Búsqueda rápida
                <Box
                  component="kbd"
                  sx={{
                    display: { xs: "none", sm: "inline-block" },
                    fontFamily: "var(--mono)",
                    fontSize: "0.68rem",
                    px: 0.8,
                    py: 0.15,
                    borderRadius: 1,
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "var(--muted)",
                  }}
                >
                  Ctrl K
                </Box>
              </Box>
            </Stack>
          </Box>

          <Box className="vv-rise" sx={{ animationDelay: "200ms" }}>
            <Terminal />
          </Box>
        </Box>

        <Stack
          direction="row"
          spacing={{ xs: 1, sm: 1.5 }}
          sx={{ mt: { xs: 4, md: 6 } }}
        >
          <Stat
            label="TODO"
            value={stats.total}
            color="#E2E8F0"
            active={filterType === "ALL"}
            onClick={() => onFilterChange("ALL")}
          />
          {Object.entries(TYPE_META).map(([key, m]) => (
            <Stat
              key={key}
              label={m.plural}
              value={stats[key]}
              color={m.color}
              active={filterType === key}
              onClick={() => onFilterChange(key)}
            />
          ))}
        </Stack>
      </Container>
    </Box>
  );
};
