import { Router } from "express";
import { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { parseId } from "../utils.js";

const router = Router();
router.use(requireAuth); // todas estas rutas piden sesión

// GET /api/favorites  → lista de ids que guardó el usuario: { ids: [3, 7, 12] }
router.get("/", async (req, res) => {
  const { rows } = await query(
    "SELECT item_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC",
    [req.user.id],
  );
  res.json({ ids: rows.map((r) => r.item_id) });
});

// PUT /api/favorites/:itemId  → guardar (si ya estaba guardado no pasa nada)
router.put("/:itemId", async (req, res) => {
  const itemId = parseId(req.params.itemId);
  if (!itemId) return res.status(400).json({ error: "Id inválido." });
  const exists = await query("SELECT 1 FROM items WHERE id = $1", [itemId]);
  if (!exists.rowCount) return res.status(404).json({ error: "Recurso no encontrado." });
  await query(
    "INSERT INTO favorites (user_id, item_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [req.user.id, itemId],
  );
  res.status(204).end();
});

// DELETE /api/favorites/:itemId  → quitar de guardados
router.delete("/:itemId", async (req, res) => {
  const itemId = parseId(req.params.itemId);
  if (!itemId) return res.status(400).json({ error: "Id inválido." });
  await query("DELETE FROM favorites WHERE user_id = $1 AND item_id = $2", [req.user.id, itemId]);
  res.status(204).end();
});

export default router;
