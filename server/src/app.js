import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import itemRoutes from "./routes/items.js";
import favoriteRoutes from "./routes/favorites.js";
import suggestionRoutes from "./routes/suggestions.js";
import userRoutes from "./routes/users.js";

export function createApp() {
  const app = express();

  // Render/Vercel ponen un proxy delante; necesario para ver la IP real (límite de intentos).
  app.set("trust proxy", 1);
  app.use(helmet());

  // CORS: solo los sitios de esta lista pueden llamar a la API desde el navegador.
  const allowed = (process.env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean);
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)),
    }),
  );

  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/auth", authRoutes);
  app.use("/api/items", itemRoutes);
  app.use("/api/favorites", favoriteRoutes);
  app.use("/api/suggestions", suggestionRoutes);
  app.use("/api/users", userRoutes);

  app.use((_req, res) => res.status(404).json({ error: "Ruta no encontrada." }));

  // Manejo central de errores: nunca mostramos detalles internos al cliente.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "El JSON enviado no es válido." });
    }
    console.error(err);
    res.status(500).json({ error: "Error interno del servidor." });
  });

  return app;
}
