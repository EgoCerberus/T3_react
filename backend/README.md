# DEVVAULT API (backend)

API en **Node.js + Express** con base de datos **PostgreSQL en Neon**.

```
React (Vercel)  ──fetch──►  API Express (Render)  ──SQL──►  PostgreSQL (Neon)
```

---

## PARTE 1 · Crear la base de datos en Neon

1. Entra a **https://neon.tech** → **Sign up** (puedes usar tu cuenta de GitHub).
2. Crea un proyecto: **New Project** → nombre `devvault` → elige la región más cercana (por ejemplo *AWS US East*) → **Create**.
3. En el panel del proyecto presiona el botón **Connect**.
4. Verás una dirección que empieza con `postgresql://…`. Presiona **Copy snippet** / copiar.
   Esa es tu **connection string**. Tiene tu clave adentro: **no la compartas ni la subas a GitHub.**

## PARTE 2 · Configurar el backend en tu computador

1. Abre la carpeta `server` en la terminal de VS Code:
   ```
   cd server
   npm install
   ```
2. Crea tu archivo de configuración: **copia** `.env.example` y renombra la copia a `.env`
   (exactamente `.env`, con el punto al inicio).
3. Abre `.env` y rellena:
   - `DATABASE_URL` → pega la connection string de Neon.
   - `JWT_SECRET` → escribe un texto largo inventado (30+ caracteres).
   - `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` → los datos de **tu** cuenta admin.
4. Crea las tablas y carga los 79 recursos + tu admin:
   ```
   npm run migrate
   npm run seed
   ```
   Deberías ver `✅ Tablas creadas`, `✅ 79 recursos cargados` y `✅ Admin creado`.
   (Puedes verlos en Neon → **Tables**.)
5. Arranca la API:
   ```
   npm run dev
   ```
   Abre http://localhost:3000/api/health → debe mostrar `{"ok":true}`
   y http://localhost:3000/api/items → debe mostrar los recursos en JSON.

## PARTE 3 · Probar que todo funciona (opcional pero recomendado)

Los tests necesitan una base **aparte** (borran datos). En Neon crea una *branch* o un proyecto
`devvault-test`, y corre:
```
TEST_DATABASE_URL="postgresql://..." npm test      # Mac/Linux/Git Bash
```
> Nunca uses la connection string de tu base real aquí.

## PARTE 4 · Desplegar la API en Render (gratis)

Neon solo guarda datos; el código Express necesita un servidor. Usamos **Render**.

1. Sube todo el proyecto a GitHub (el `.env` NO se sube: ya está en `.gitignore`).
2. En **https://render.com** → **New + → Web Service** → conecta tu repositorio.
3. Configura:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance type:** Free
4. En **Environment** añade las variables (las mismas del `.env`):
   `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS` (la URL de tu Vercel, p. ej. `https://devvault.vercel.app`).
   No hace falta poner `ADMIN_*`: el admin ya lo creaste con `npm run seed`.
5. **Create Web Service.** Al terminar tendrás una URL como `https://devvault-api.onrender.com`.
   Prueba `https://…onrender.com/api/health`.

> El plan gratis de Render "duerme" tras ~15 min sin uso: la primera petición después puede tardar unos 30-60 s. Es normal.

---

## Endpoints

| Método | Ruta | Quién | Qué hace |
|---|---|---|---|
| POST | `/api/auth/register` | público | Crear cuenta (siempre rol `user`) |
| POST | `/api/auth/login` | público | Iniciar sesión → token |
| GET | `/api/auth/me` | sesión | Ver mi usuario |
| PATCH | `/api/auth/me` | sesión | Editar mi perfil |
| PATCH | `/api/auth/password` | sesión | Cambiar mi contraseña |
| POST | `/api/auth/reset-password` | público | Recuperar clave (modo demo: usuario + correo) |
| GET | `/api/items` | público | Listar recursos |
| POST / PUT / DELETE | `/api/items[/:id]` | **admin** | Crear / editar / eliminar |
| GET | `/api/favorites` | sesión | Mis favoritos |
| PUT / DELETE | `/api/favorites/:itemId` | sesión | Guardar / quitar favorito |
| POST | `/api/suggestions` | sesión | Sugerir un recurso |
| GET | `/api/suggestions/mine` | sesión | Mis sugerencias y su estado |
| GET | `/api/suggestions?status=pending` | **admin** | Cola de revisión |
| POST | `/api/suggestions/:id/approve` · `/reject` | **admin** | Aprobar (crea el recurso) / rechazar |
| GET | `/api/users` · `/api/users/stats` | **admin** | Lista de usuarios y números |
| PATCH / DELETE | `/api/users/:id` | **admin** | Cambiar rol, bloquear, eliminar |

Las peticiones con sesión llevan la cabecera `Authorization: Bearer <token>`.

## Seguridad aplicada
- Contraseñas guardadas con **bcrypt** (nunca en texto plano).
- El **rol se verifica en el servidor** en cada petición (no se puede falsificar desde el navegador).
- Si un admin bloquea a alguien, pierde acceso **al instante**.
- No se puede dejar el sistema sin admins ni auto-bloquearse.
- Consultas SQL parametrizadas (protege contra inyección SQL), validación de datos, límite de intentos de login y CORS restringido.

## Limitación conocida
`/api/auth/reset-password` valida solo con usuario + correo (como pedía la pantalla "Recuperar").
Un sistema real enviaría un enlace por correo electrónico.
