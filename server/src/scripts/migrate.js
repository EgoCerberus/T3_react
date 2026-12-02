// Crea las tablas en la base de datos:  npm run migrate
import "dotenv/config";
import { readFileSync } from "node:fs";
import { pool } from "../db.js";

if (!process.env.DATABASE_URL) {
  console.error("❌ Falta DATABASE_URL en el archivo .env");
  process.exit(1);
}

const sql = readFileSync(new URL("../../sql/schema.sql", import.meta.url), "utf8");
try {
  await pool.query(sql);
  console.log("✅ Tablas creadas (o ya existían).");
} catch (e) {
  console.error("❌ No se pudo migrar:", e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
