import { Router } from "express";
import { pool, query } from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { cleanItem, parseId, publicItem } from "../utils.js";

const router = Router();
router.use(requireAuth);

const SCOLS = `s.id, s.type, s.tag, s.title, s.summary, s.value, s.status,
  s.admin_note AS "adminNote", s.created_at AS "createdAt", s.reviewed_at AS "reviewedAt"`;

// POST /api/suggestions  → cualquier usuario con sesión propone un recurso
router.post("/", async (req, res) => {
  const { data, error } = cleanItem(req.body);
  if (error) return res.status(400).json({ error });

  // Límite sencillo anti-spam: máximo 10 sugerencias pendientes por usuario.
  const pending = await query(
    "SELECT count(*)::int AS n FROM suggestions WHERE user_id = $1 AND status = 'pending'",
    [req.user.id],
  );
  if (pending.rows[0].n >= 10) {
    return res.status(429).json({ error: "Ya tienes 10 sugerencias pendientes. Espera a que las revisen." });
  }

  const { rows } = await query(
    `INSERT INTO suggestions (user_id, type, tag, title, summary, value)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, type, tag, title, summary, value, status, created_at AS "createdAt"`,
    [req.user.id, data.type, data.tag, data.title, data.summary, data.value],
  );
  res.status(201).json({ suggestion: rows[0] });
});

// GET /api/suggestions/mine  → mis sugerencias y su estado
router.get("/mine", async (req, res) => {
  const { rows } = await query(
    `SELECT ${SCOLS} FROM suggestions s WHERE s.user_id = $1 ORDER BY s.id DESC`,
    [req.user.id],
  );
  res.json({ suggestions: rows });
});

// GET /api/suggestions?status=pending  → solo admin
router.get("/", requireRole("admin"), async (req, res) => {
  const status = ["pending", "approved", "rejected"].includes(req.query.status)
    ? req.query.status
    : "pending";
  const { rows } = await query(
    `SELECT ${SCOLS}, u.username AS author
     FROM suggestions s JOIN users u ON u.id = s.user_id
     WHERE s.status = $1 ORDER BY s.id DESC`,
    [status],
  );
  res.json({ suggestions: rows });
});

// POST /api/suggestions/:id/approve  → solo admin: la convierte en recurso real
router.post("/:id/approve", requireRole("admin"), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido." });

  // Transacción: o se hacen las dos cosas (crear item + marcar aprobada) o ninguna.
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query(
      "SELECT * FROM suggestions WHERE id = $1 AND status = 'pending' FOR UPDATE",
      [id],
    );
    const s = found.rows[0];
    if (!s) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Sugerencia no encontrada o ya revisada." });
    }
    const item = await client.query(
      `INSERT INTO items (type, tag, title, summary, value, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, type, tag, title, summary, value`,
      [s.type, s.tag, s.title, s.summary, s.value, s.user_id],
    );
    await client.query(
      "UPDATE suggestions SET status = 'approved', reviewed_by = $1, reviewed_at = now() WHERE id = $2",
      [req.user.id, id],
    );
    await client.query("COMMIT");
    res.json({ item: publicItem(item.rows[0]) });
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
});

// POST /api/suggestions/:id/reject  { note? }  → solo admin
router.post("/:id/reject", requireRole("admin"), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido." });
  const note = typeof req.body?.note === "string" ? req.body.note.trim().slice(0, 300) : null;
  const { rowCount } = await query(
    `UPDATE suggestions SET status = 'rejected', admin_note = $1, reviewed_by = $2, reviewed_at = now()
     WHERE id = $3 AND status = 'pending'`,
    [note || null, req.user.id, id],
  );
  if (!rowCount) return res.status(404).json({ error: "Sugerencia no encontrada o ya revisada." });
  res.json({ ok: true });
});

export default router;
