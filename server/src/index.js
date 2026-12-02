import "dotenv/config";
import { createApp } from "./app.js";

const missing = ["DATABASE_URL", "JWT_SECRET"].filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`❌ Faltan variables en el archivo .env: ${missing.join(", ")}`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 16) {
  console.error("❌ JWT_SECRET es muy corto: usa al menos 16 caracteres (mejor 32+).");
  process.exit(1);
}

const port = process.env.PORT || 3000;
createApp().listen(port, () => console.log(`✅ API de DEVVAULT lista en el puerto ${port}`));
