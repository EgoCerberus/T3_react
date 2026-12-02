// Pruebas de la API contra una base de datos REAL (solo de pruebas).
// Uso:  TEST_DATABASE_URL=postgresql://... npm test
// ⚠️ Borra el contenido de las tablas: nunca apuntes esto a tu base de Neon "de verdad".
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";

if (!process.env.TEST_DATABASE_URL) {
  console.error("Falta TEST_DATABASE_URL (base de datos SOLO para pruebas).");
  process.exit(1);
}
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.JWT_SECRET = "secreto-de-pruebas-muy-largo-1234567890";
process.env.DISABLE_RATE_LIMIT = "1";

const { createApp } = await import("../src/app.js");
const { pool } = await import("../src/db.js");

let server;
let base;

const api = async (method, path, { token, body, raw } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined || raw ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};

const register = async (username, extra = {}) =>
  api("POST", "/api/auth/register", {
    body: { username, email: `${username}@test.com`, password: "clave-segura-1", ...extra },
  });

let adminToken;
let ana; // { token, id }
let beto;

before(async () => {
  await pool.query("TRUNCATE favorites, suggestions, items, users RESTART IDENTITY CASCADE");
  await pool.query(readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8"));
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}`;

  // Admin inicial (igual que haría "npm run seed")
  await pool.query(
    "INSERT INTO users (username, email, password_hash, role) VALUES ('root','root@test.com',$1,'admin')",
    [await bcrypt.hash("admin-clave-1", 10)],
  );
  const login = await api("POST", "/api/auth/login", { body: { identifier: "root", password: "admin-clave-1" } });
  adminToken = login.data.token;
});

after(async () => {
  server.close();
  await pool.end();
});

test("health responde ok", async () => {
  const r = await api("GET", "/api/health");
  assert.equal(r.status, 200);
  assert.equal(r.data.ok, true);
});

test("registro: crea usuario y SIEMPRE con rol user (ignora role=admin)", async () => {
  const r = await register("ana", { role: "admin" });
  assert.equal(r.status, 201);
  assert.equal(r.data.user.role, "user");
  assert.ok(r.data.token);
  assert.equal(r.data.user.password_hash, undefined);
  ana = { token: r.data.token, id: r.data.user.id };
  const b = await register("beto");
  beto = { token: b.data.token, id: b.data.user.id };
});

test("registro: valida duplicados, correo y contraseña", async () => {
  assert.equal((await register("ANA")).status, 409); // mismo usuario, distinta mayúscula
  assert.equal((await register("otro", { email: "ana@test.com" })).status, 409);
  assert.equal((await register("otro2", { email: "malcorreo" })).status, 400);
  assert.equal((await register("otro3", { password: "123" })).status, 400);
  assert.equal((await register("a")).status, 400);
});

test("login: por usuario o por correo; rechaza clave incorrecta", async () => {
  const a = await api("POST", "/api/auth/login", { body: { identifier: "ana", password: "clave-segura-1" } });
  assert.equal(a.status, 200);
  const b = await api("POST", "/api/auth/login", { body: { identifier: "ANA@test.com", password: "clave-segura-1" } });
  assert.equal(b.status, 200);
  assert.equal((await api("POST", "/api/auth/login", { body: { identifier: "ana", password: "mala" } })).status, 401);
  assert.equal((await api("POST", "/api/auth/login", { body: { identifier: "fantasma", password: "x" } })).status, 401);
  assert.equal((await api("POST", "/api/auth/login", { body: {} })).status, 400);
});

test("me: exige token y devuelve el usuario", async () => {
  assert.equal((await api("GET", "/api/auth/me")).status, 401);
  assert.equal((await api("GET", "/api/auth/me", { token: "basura" })).status, 401);
  const r = await api("GET", "/api/auth/me", { token: ana.token });
  assert.equal(r.data.user.username, "ana");
});

test("JSON roto devuelve 400 (no 500)", async () => {
  const r = await api("POST", "/api/auth/login", { raw: "{esto no es json" });
  assert.equal(r.status, 400);
});

let itemId;
test("items: lectura pública, escritura solo admin", async () => {
  assert.equal((await api("GET", "/api/items")).status, 200);
  const payload = { type: "PROMPT", title: "Mi prompt", tag: "Test", summary: "resumen", value: "Hola {{x}}" };

  assert.equal((await api("POST", "/api/items", { body: payload })).status, 401); // sin sesión
  assert.equal((await api("POST", "/api/items", { token: ana.token, body: payload })).status, 403); // user

  const ok = await api("POST", "/api/items", { token: adminToken, body: payload });
  assert.equal(ok.status, 201);
  itemId = ok.data.item.id;

  const list = await api("GET", "/api/items");
  assert.equal(list.data.items.length, 1);
  assert.equal(list.data.items[0].title, "Mi prompt");
});

test("items: validaciones (URL obligatoria en LINK/TOOL, sin javascript:)", async () => {
  const bad = (b) => api("POST", "/api/items", { token: adminToken, body: b });
  assert.equal((await bad({ type: "LINK", title: "x", value: "no-es-url" })).status, 400);
  assert.equal((await bad({ type: "LINK", title: "x", value: "javascript:alert(1)" })).status, 400);
  assert.equal((await bad({ type: "NADA", title: "x", value: "https://a.com" })).status, 400);
  assert.equal((await bad({ type: "TOOL", title: "", value: "https://a.com" })).status, 400);
  assert.equal((await bad({ type: "TOOL", title: "ok", value: "https://a.com" })).status, 201);
});

test("items: admin edita y elimina; user no puede", async () => {
  const edit = { type: "PROMPT", title: "Editado", tag: "Test", summary: "s", value: "nuevo" };
  assert.equal((await api("PUT", `/api/items/${itemId}`, { token: ana.token, body: edit })).status, 403);
  const r = await api("PUT", `/api/items/${itemId}`, { token: adminToken, body: edit });
  assert.equal(r.data.item.title, "Editado");
  assert.equal((await api("PUT", "/api/items/99999", { token: adminToken, body: edit })).status, 404);
  assert.equal((await api("PUT", "/api/items/abc", { token: adminToken, body: edit })).status, 400);

  assert.equal((await api("DELETE", `/api/items/${itemId}`, { token: ana.token })).status, 403);
  assert.equal((await api("DELETE", `/api/items/${itemId}`, { token: adminToken })).status, 204);
  assert.equal((await api("DELETE", `/api/items/${itemId}`, { token: adminToken })).status, 404);
});

test("favoritos: guardar, listar, idempotente, quitar, y aislados por usuario", async () => {
  const it = await api("POST", "/api/items", {
    token: adminToken,
    body: { type: "LINK", title: "Para guardar", value: "https://ejemplo.com" },
  });
  const id = it.data.item.id;

  assert.equal((await api("GET", "/api/favorites")).status, 401);
  assert.equal((await api("PUT", `/api/favorites/${id}`, { token: ana.token })).status, 204);
  assert.equal((await api("PUT", `/api/favorites/${id}`, { token: ana.token })).status, 204); // repetido: ok
  assert.equal((await api("PUT", "/api/favorites/99999", { token: ana.token })).status, 404);

  assert.deepEqual((await api("GET", "/api/favorites", { token: ana.token })).data.ids, [id]);
  assert.deepEqual((await api("GET", "/api/favorites", { token: beto.token })).data.ids, []);

  assert.equal((await api("DELETE", `/api/favorites/${id}`, { token: ana.token })).status, 204);
  assert.deepEqual((await api("GET", "/api/favorites", { token: ana.token })).data.ids, []);
});

test("sugerencias: user propone, admin aprueba/rechaza, se convierte en item", async () => {
  const body = { type: "LINK", title: "Sugerido", tag: "Web", summary: "buen sitio", value: "https://sugerido.dev" };
  assert.equal((await api("POST", "/api/suggestions", { body })).status, 401);
  assert.equal((await api("POST", "/api/suggestions", { token: ana.token, body: { ...body, value: "x" } })).status, 400);

  const s1 = await api("POST", "/api/suggestions", { token: ana.token, body });
  assert.equal(s1.status, 201);
  assert.equal(s1.data.suggestion.status, "pending");
  const s2 = await api("POST", "/api/suggestions", { token: ana.token, body: { ...body, title: "Segunda" } });

  // Un user NO puede ver la cola de admin ni aprobar
  assert.equal((await api("GET", "/api/suggestions", { token: ana.token })).status, 403);
  assert.equal((await api("POST", `/api/suggestions/${s1.data.suggestion.id}/approve`, { token: ana.token })).status, 403);

  const pending = await api("GET", "/api/suggestions?status=pending", { token: adminToken });
  assert.equal(pending.data.suggestions.length, 2);
  assert.equal(pending.data.suggestions[0].author, "ana");

  const before = (await api("GET", "/api/items")).data.items.length;
  const ap = await api("POST", `/api/suggestions/${s1.data.suggestion.id}/approve`, { token: adminToken });
  assert.equal(ap.status, 200);
  assert.equal(ap.data.item.title, "Sugerido");
  assert.equal((await api("GET", "/api/items")).data.items.length, before + 1);
  assert.equal((await api("POST", `/api/suggestions/${s1.data.suggestion.id}/approve`, { token: adminToken })).status, 404);

  const rj = await api("POST", `/api/suggestions/${s2.data.suggestion.id}/reject`, {
    token: adminToken,
    body: { note: "Duplicado" },
  });
  assert.equal(rj.status, 200);

  const mine = await api("GET", "/api/suggestions/mine", { token: ana.token });
  const byTitle = Object.fromEntries(mine.data.suggestions.map((s) => [s.title, s]));
  assert.equal(byTitle["Sugerido"].status, "approved");
  assert.equal(byTitle["Segunda"].status, "rejected");
  assert.equal(byTitle["Segunda"].adminNote, "Duplicado");
  assert.equal((await api("GET", "/api/suggestions/mine", { token: beto.token })).data.suggestions.length, 0);
});

test("perfil y contraseña: editar datos, cambiar y recuperar clave", async () => {
  const p = await api("PATCH", "/api/auth/me", { token: beto.token, body: { username: "beto2" } });
  assert.equal(p.data.user.username, "beto2");
  assert.equal((await api("PATCH", "/api/auth/me", { token: beto.token, body: { username: "ana" } })).status, 409);

  assert.equal(
    (await api("PATCH", "/api/auth/password", { token: beto.token, body: { currentPassword: "mala", newPassword: "nueva-clave-9" } })).status,
    401,
  );
  assert.equal(
    (await api("PATCH", "/api/auth/password", { token: beto.token, body: { currentPassword: "clave-segura-1", newPassword: "nueva-clave-9" } })).status,
    200,
  );
  assert.equal((await api("POST", "/api/auth/login", { body: { identifier: "beto2", password: "nueva-clave-9" } })).status, 200);

  const rs = await api("POST", "/api/auth/reset-password", {
    body: { username: "beto2", email: "beto@test.com", newPassword: "otra-clave-77" },
  });
  assert.equal(rs.status, 200);
  assert.equal((await api("POST", "/api/auth/login", { body: { identifier: "beto2", password: "otra-clave-77" } })).status, 200);
  assert.equal(
    (await api("POST", "/api/auth/reset-password", { body: { username: "beto2", email: "otro@x.com", newPassword: "otra-clave-77" } })).status,
    404,
  );
});

test("usuarios: solo admin; cambiar rol; protecciones", async () => {
  assert.equal((await api("GET", "/api/users")).status, 401);
  assert.equal((await api("GET", "/api/users", { token: ana.token })).status, 403);

  const list = await api("GET", "/api/users", { token: adminToken });
  assert.equal(list.status, 200);
  assert.equal(list.data.users.length, 3);
  assert.equal(list.data.users[0].password_hash, undefined);

  const stats = await api("GET", "/api/users/stats", { token: adminToken });
  assert.equal(stats.data.stats.users, 3);

  const rootId = list.data.users.find((u) => u.username === "root").id;
  // El único admin no puede degradarse ni bloquearse ni borrarse a sí mismo
  assert.equal((await api("PATCH", `/api/users/${rootId}`, { token: adminToken, body: { role: "user" } })).status, 400);
  assert.equal((await api("PATCH", `/api/users/${rootId}`, { token: adminToken, body: { isActive: false } })).status, 400);
  assert.equal((await api("DELETE", `/api/users/${rootId}`, { token: adminToken })).status, 400);

  // Validaciones
  assert.equal((await api("PATCH", `/api/users/${ana.id}`, { token: adminToken, body: { role: "dios" } })).status, 400);
  assert.equal((await api("PATCH", `/api/users/${ana.id}`, { token: adminToken, body: {} })).status, 400);
  assert.equal((await api("PATCH", "/api/users/99999", { token: adminToken, body: { role: "user" } })).status, 404);

  // Ana sube a admin y ahora puede usar rutas de admin (efecto inmediato)
  const up = await api("PATCH", `/api/users/${ana.id}`, { token: adminToken, body: { role: "admin" } });
  assert.equal(up.data.user.role, "admin");
  assert.equal((await api("GET", "/api/users", { token: ana.token })).status, 200);

  // Con 2 admins, root ya puede degradarse...
  assert.equal((await api("PATCH", `/api/users/${ana.id}`, { token: adminToken, body: { role: "user" } })).status, 200);
  // ...y ana, de nuevo user, vuelve a perder acceso
  assert.equal((await api("GET", "/api/users", { token: ana.token })).status, 403);
});

test("usuarios: bloquear corta el acceso al instante; eliminar borra sus datos", async () => {
  const off = await api("PATCH", `/api/users/${beto.id}`, { token: adminToken, body: { isActive: false } });
  assert.equal(off.data.user.isActive, false);
  assert.equal((await api("GET", "/api/auth/me", { token: beto.token })).status, 403);
  assert.equal((await api("POST", "/api/auth/login", { body: { identifier: "beto2", password: "otra-clave-77" } })).status, 403);

  await api("PATCH", `/api/users/${beto.id}`, { token: adminToken, body: { isActive: true } });
  assert.equal((await api("GET", "/api/auth/me", { token: beto.token })).status, 200);

  // beto guarda un favorito y una sugerencia; al eliminarlo desaparecen (CASCADE)
  const items = (await api("GET", "/api/items")).data.items;
  await api("PUT", `/api/favorites/${items[0].id}`, { token: beto.token });
  await api("POST", "/api/suggestions", {
    token: beto.token,
    body: { type: "PROMPT", title: "de beto", value: "algo" },
  });
  assert.equal((await api("DELETE", `/api/users/${beto.id}`, { token: adminToken })).status, 204);
  assert.equal((await api("GET", "/api/auth/me", { token: beto.token })).status, 401);
  const left = await pool.query("SELECT (SELECT count(*) FROM favorites WHERE user_id=$1)::int AS f, (SELECT count(*) FROM suggestions WHERE user_id=$1)::int AS s", [beto.id]);
  assert.deepEqual(left.rows[0], { f: 0, s: 0 });
  assert.equal((await api("DELETE", `/api/users/${beto.id}`, { token: adminToken })).status, 404);
});

test("ruta inexistente → 404 en JSON", async () => {
  const r = await api("GET", "/api/nada");
  assert.equal(r.status, 404);
});
