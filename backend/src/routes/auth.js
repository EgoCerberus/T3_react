import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { query } from "../db.js";
import { requireAuth, signToken } from "../middleware/auth.js";
import { checkPassword, cleanCredentials, isEmail, publicUser } from "../utils.js";

const router = Router();

// Máximo 20 intentos cada 15 minutos por IP en login/registro (frena fuerza bruta).
// En tests se desactiva con DISABLE_RATE_LIMIT=1.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.DISABLE_RATE_LIMIT === "1",
  message: { error: "Demasiados intentos. Espera unos minutos." },
});

// Hash falso para gastar el mismo tiempo cuando el usuario no existe.
const DUMMY_HASH = bcrypt.hashSync("no-existe", 10);

// POST /api/auth/register  → crea una cuenta SIEMPRE con rol "user".
// (El rol nunca se acepta desde el cliente: así nadie se hace admin solo.)
router.post("/register", authLimiter, async (req, res) => {
  const { data, error } = cleanCredentials(req.body || {});
  if (error) return res.status(400).json({ error });

  const hash = await bcrypt.hash(data.password, 10);
  try {
    const { rows } = await query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, role, is_active, created_at`,
      [data.username, data.email, hash],
    );
    res.status(201).json({ token: signToken(rows[0]), user: publicUser(rows[0]) });
  } catch (e) {
    if (e.code === "23505") {
      return res.status(409).json({ error: "Ese usuario o correo ya está registrado." });
    }
    throw e;
  }
});

// POST /api/auth/login  { identifier: usuario o correo, password }
router.post("/login", authLimiter, async (req, res) => {
  const identifier = String(req.body?.identifier || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!identifier || !password) {
    return res.status(400).json({ error: "Completa tu usuario y contraseña." });
  }

  const { rows } = await query(
    `SELECT * FROM users WHERE lower(username) = $1 OR lower(email) = $1`,
    [identifier],
  );
  const user = rows[0];
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok) return res.status(401).json({ error: "Usuario o contraseña incorrectos." });
  if (!user.is_active) return res.status(403).json({ error: "Tu cuenta está desactivada." });

  res.json({ token: signToken(user), user: publicUser(user) });
});

// GET /api/auth/me  → quién soy (sirve para restaurar la sesión al recargar)
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

// PATCH /api/auth/me  { username?, email? }  → editar mi perfil
router.patch("/me", requireAuth, async (req, res) => {
  const username = req.body?.username === undefined ? req.user.username : String(req.body.username).trim();
  const email = req.body?.email === undefined ? req.user.email : String(req.body.email).trim().toLowerCase();
  if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
    return res.status(400).json({ error: "El usuario debe tener 3-30 caracteres (letras, números, _ . -)." });
  }
  if (!isEmail(email)) return res.status(400).json({ error: "El correo no es válido." });

  try {
    const { rows } = await query(
      `UPDATE users SET username = $1, email = $2 WHERE id = $3
       RETURNING id, username, email, role, is_active, created_at`,
      [username, email, req.user.id],
    );
    res.json({ user: publicUser(rows[0]) });
  } catch (e) {
    if (e.code === "23505") return res.status(409).json({ error: "Ese usuario o correo ya está en uso." });
    throw e;
  }
});

// PATCH /api/auth/password  { currentPassword, newPassword }
router.patch("/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const pwdError = checkPassword(newPassword);
  if (pwdError) return res.status(400).json({ error: pwdError });

  const { rows } = await query("SELECT password_hash FROM users WHERE id = $1", [req.user.id]);
  const ok = await bcrypt.compare(String(currentPassword || ""), rows[0].password_hash);
  if (!ok) return res.status(401).json({ error: "La contraseña actual es incorrecta." });

  await query("UPDATE users SET password_hash = $1 WHERE id = $2", [
    await bcrypt.hash(newPassword, 10),
    req.user.id,
  ]);
  res.json({ ok: true });
});

// POST /api/auth/reset-password  { username, email, newPassword }
// ⚠️ SOLO PARA DEMO/ENTREGA: valida con usuario + correo (como pedía la pantalla
// "Recuperar"). En producción real se enviaría un enlace por correo electrónico.
router.post("/reset-password", authLimiter, async (req, res) => {
  const username = String(req.body?.username || "").trim().toLowerCase();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const pwdError = checkPassword(req.body?.newPassword);
  if (pwdError) return res.status(400).json({ error: pwdError });

  const { rowCount } = await query(
    `UPDATE users SET password_hash = $1
     WHERE lower(username) = $2 AND lower(email) = $3 AND is_active`,
    [await bcrypt.hash(req.body.newPassword, 10), username, email],
  );
  if (!rowCount) {
    return res.status(404).json({ error: "No encontramos una cuenta con ese usuario y correo." });
  }
  res.json({ ok: true });
});

export default router;
