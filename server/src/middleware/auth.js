import jwt from "jsonwebtoken";
import { query } from "../db.js";

/**
 * Exige que la petición traiga un token válido:  Authorization: Bearer <token>
 * Siempre consulta la base de datos, así que si un admin bloquea o cambia el rol
 * de alguien, el cambio aplica de inmediato (no hay que esperar a que expire el token).
 */
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Debes iniciar sesión." });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Sesión inválida o expirada." });
  }

  const { rows } = await query(
    "SELECT id, username, email, role, is_active, created_at FROM users WHERE id = $1",
    [payload.sub],
  );
  const user = rows[0];
  if (!user) return res.status(401).json({ error: "La cuenta ya no existe." });
  if (!user.is_active) return res.status(403).json({ error: "Tu cuenta está desactivada." });

  req.user = user;
  next();
}

/** Exige un rol concreto. Se usa SIEMPRE después de requireAuth. */
export const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) {
    return res.status(403).json({ error: "No tienes permiso para hacer esto." });
  }
  next();
};

export const signToken = (user) =>
  jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
