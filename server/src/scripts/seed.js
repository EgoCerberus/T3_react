// Carga datos iniciales:  npm run seed
//  1) Los 79 recursos de la biblioteca (solo si la tabla está vacía).
//  2) El primer usuario admin, con los datos de ADMIN_* del .env.
import "dotenv/config";
import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";

try {
  const count = (await pool.query("SELECT count(*)::int AS n FROM items")).rows[0].n;
  if (count === 0) {
    const items = JSON.parse(readFileSync(new URL("../../data/catalog.json", import.meta.url), "utf8"));
    // El orden se invierte para que el primero del catálogo quede con el id más alto
    // (la API lista por id descendente, así se ve igual que en el catálogo original).
    for (const it of [...items].reverse()) {
      await pool.query(
        "INSERT INTO items (type, tag, title, summary, value) VALUES ($1,$2,$3,$4,$5)",
        [it.type, it.tag, it.title, it.summary, it.value],
      );
    }
    console.log(`✅ ${items.length} recursos cargados.`);
  } else {
    console.log(`ℹ️  Ya hay ${count} recursos, no se vuelven a cargar.`);
  }

  const { ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_USERNAME && ADMIN_EMAIL && ADMIN_PASSWORD) {
    if (ADMIN_PASSWORD.length < 8) throw new Error("ADMIN_PASSWORD debe tener al menos 8 caracteres.");
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const r = await pool.query(
      `INSERT INTO users (username, email, password_hash, role)
       VALUES ($1, lower($2), $3, 'admin') ON CONFLICT DO NOTHING`,
      [ADMIN_USERNAME, ADMIN_EMAIL, hash],
    );
    console.log(r.rowCount ? `✅ Admin "${ADMIN_USERNAME}" creado.` : "ℹ️  El admin ya existía.");
  } else {
    console.log("ℹ️  Sin ADMIN_* en .env: no se creó ningún admin.");
  }
} catch (e) {
  console.error("❌ Error en el seed:", e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
