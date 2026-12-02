import { Router } from "express";
import { query } from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { parseId } from "../utils.js";

const router = Router();
router.use(requireAuth, requireRole("admin")); // TODO este archivo es solo para admin

const toPublic = (u) => ({
  id: u.id,
  username: u.username,
  email: u.email,
  role: u.role,
  isActive: u.is_active,
  createdAt: u.created_at,
  favorites: u.favorites ?? 0,
  suggestions: u.suggestions ?? 0,
});

// ¿Quedaría al menos otro admin activo si este deja de serlo?
const otherActiveAdmins = async (exceptId) => {
  const { rows } = await query(
    "SELECT count(*)::int AS n FROM users WHERE role = 'admin' AND is_active AND id <> $1",
    [exceptId],
  );
  return rows[0].n;
};

// GET /api/users  → lista de usuarios con algunos conteos
router.get("/", async (_req, res) => {
  const { rows } = await query(
    `SELECT u.*,
       (SELECT count(*)::int FROM favorites f WHERE f.user_id = u.id)    AS favorites,
       (SELECT count(*)::int FROM suggestions s WHERE s.user_id = u.id)  AS suggestions
     FROM users u ORDER BY u.id`,
  );
  res.json({ users: rows.map(toPublic) });
});

// GET /api/users/stats  → números para el panel del admin
router.get("/stats", async (_req, res) => {
  const { rows } = await query(
    `SELECT
       (SELECT count(*)::int FROM users)                                  AS users,
       (SELECT count(*)::int FROM items)                                  AS items,
       (SELECT count(*)::int FROM suggestions WHERE status = 'pending')   AS "pendingSuggestions",
       (SELECT count(*)::int FROM favorites)                              AS favorites`,
  );
  res.json({ stats: rows[0] });
});

// PATCH /api/users/:id  { role?, isActive? }  → cambiar rol o bloquear/activar
router.patch("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido." });

  const { role, isActive } = req.body || {};
  if (role !== undefined && !["admin", "user"].includes(role)) {
    return res.status(400).json({ error: "El rol debe ser admin o user." });
  }
  if (isActive !== undefined && typeof isActive !== "boolean") {
    return res.status(400).json({ error: "isActive debe ser true o false." });
  }
  if (role === undefined && isActive === undefined) {
    return res.status(400).json({ error: "Nada que actualizar." });
  }

  const found = await query("SELECT * FROM users WHERE id = $1", [id]);
  const target = found.rows[0];
  if (!target) return res.status(404).json({ error: "Usuario no encontrado." });

  const demoting = role !== undefined && role !== "admin" && target.role === "admin";
  const disabling = isActive === false && target.is_active;

  if (id === req.user.id && (demoting || disabling)) {
    return res.status(400).json({ error: "No puedes quitarte el rol de admin ni bloquearte a ti mismo." });
  }
  if (target.role === "admin" && (demoting || disabling) && (await otherActiveAdmins(id)) === 0) {
    return res.status(400).json({ error: "Debe quedar al menos un admin activo." });
  }

  const { rows } = await query(
    `UPDATE users SET role = COALESCE($1, role), is_active = COALESCE($2, is_active)
     WHERE id = $3 RETURNING *`,
    [role ?? null, isActive ?? null, id],
  );
  res.json({ user: toPublic(rows[0]) });
});

// DELETE /api/users/:id
router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido." });
  if (id === req.user.id) return res.status(400).json({ error: "No puedes eliminar tu propia cuenta." });

  const found = await query("SELECT role, is_active FROM users WHERE id = $1", [id]);
  const target = found.rows[0];
  if (!target) return res.status(404).json({ error: "Usuario no encontrado." });
  if (target.role === "admin" && target.is_active && (await otherActiveAdmins(id)) === 0) {
    return res.status(400).json({ error: "Debe quedar al menos un admin activo." });
  }

  await query("DELETE FROM users WHERE id = $1", [id]);
  res.status(204).end();
});

export default router;
