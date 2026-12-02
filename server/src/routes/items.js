import { Router } from "express";
import { query } from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { cleanItem, parseId, publicItem } from "../utils.js";

const router = Router();
const COLS = "id, type, tag, title, summary, value";

// GET /api/items  → público: cualquiera puede explorar la biblioteca.
// Orden: los más recientes primero (igual que al añadir en el front).
router.get("/", async (_req, res) => {
  const { rows } = await query(`SELECT ${COLS} FROM items ORDER BY id DESC`);
  res.json({ items: rows.map(publicItem) });
});

// POST /api/items  → solo admin
router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { data, error } = cleanItem(req.body);
  if (error) return res.status(400).json({ error });
  const { rows } = await query(
    `INSERT INTO items (type, tag, title, summary, value, created_by)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLS}`,
    [data.type, data.tag, data.title, data.summary, data.value, req.user.id],
  );
  res.status(201).json({ item: publicItem(rows[0]) });
});

// PUT /api/items/:id  → solo admin (editar)
router.put("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido." });
  const { data, error } = cleanItem(req.body);
  if (error) return res.status(400).json({ error });
  const { rows } = await query(
    `UPDATE items SET type = $1, tag = $2, title = $3, summary = $4, value = $5, updated_at = now()
     WHERE id = $6 RETURNING ${COLS}`,
    [data.type, data.tag, data.title, data.summary, data.value, id],
  );
  if (!rows[0]) return res.status(404).json({ error: "Recurso no encontrado." });
  res.json({ item: publicItem(rows[0]) });
});

// DELETE /api/items/:id  → solo admin
router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido." });
  const { rowCount } = await query("DELETE FROM items WHERE id = $1", [id]);
  if (!rowCount) return res.status(404).json({ error: "Recurso no encontrado." });
  res.status(204).end();
});

export default router;
