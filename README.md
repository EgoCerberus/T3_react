<div align="center">

# `>_` DEVVAULT

### Deja de buscar en 20 pestañas. Tu biblioteca de **prompts, links & tools** para devs.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&labelColor=06080D)
![MUI](https://img.shields.io/badge/Material%20UI-5-007FFF?logo=mui&logoColor=white&labelColor=06080D)
![Node](https://img.shields.io/badge/Node-Express%205-339933?logo=nodedotjs&logoColor=white&labelColor=06080D)
![Postgres](https://img.shields.io/badge/PostgreSQL-Neon-00E599?logo=postgresql&logoColor=white&labelColor=06080D)
![Lighthouse](https://img.shields.io/badge/Lighthouse-100%20%C2%B7%20100%20%C2%B7%20100-F59E0B?labelColor=06080D)
![License](https://img.shields.io/badge/license-MIT-22D3EE?labelColor=06080D)

![DevVault](docs/home.png)

### 🌐 [**Ver la demo en vivo →**](https://t3-react-psi.vercel.app/)

[![Demo](https://img.shields.io/badge/Demo-Vercel-000000?logo=vercel&logoColor=white)](https://t3-react-psi.vercel.app/)
[![API](https://img.shields.io/badge/API-Render-46E3B7?logo=render&logoColor=white&labelColor=06080D)](https://t3-react-qyhj.onrender.com/api/health)

</div>

## 🔗 Enlaces

| | URL |
|---|---|
| 🖥️ **Aplicación (Vercel)** | https://t3-react-psi.vercel.app/ |
| ⚙️ **API (Render)** | https://t3-react-qyhj.onrender.com |
| ❤️ Estado de la API | https://t3-react-qyhj.onrender.com/api/health |

> La API corre en el plan gratis de Render: si estuvo inactiva, la primera carga puede tardar hasta un minuto en despertar.

---

## ✨ ¿Qué es DevVault?

Todo dev tiene lo mismo: un prompt genial perdido en un chat, 40 marcadores que nunca abre y una lista de
herramientas en un `notas.txt`. **DevVault junta todo en un solo lugar**: una biblioteca curada, buscable en
milisegundos y lista para copiar y pegar.

| Tipo | Para qué sirve |
|---|---|
| 🧠 **PROMPTS** | Plantillas con variables `{{así}}` resaltadas, listas para rellenar y pegar en tu IA favorita. |
| 🔗 **LINKS** | Documentación, guías y referencias que sí se usan, con su categoría. |
| 🛠️ **TOOLS** | Las herramientas para montar tu entorno, con enlace directo de descarga. |

## 🚀 Lo innovador

- **Prompts como código**: detecta las variables `{{ }}` y las resalta; ves líneas y variables antes de copiar.
- **Paleta de comandos `Ctrl K`**: busca y ejecuta sin tocar el mouse (el `/` enfoca el filtro). Como tu editor.
- **Una biblioteca viva y comunitaria**: los usuarios **sugieren** recursos y un admin los **aprueba** (flujo de moderación real, en transacción).
- **Roles de verdad**: el rol se valida **en el servidor** en cada petición. Bloquear a alguien le corta el acceso al instante.
- **Instalable (PWA)** y con diseño *terminal-first* pensado para devs: se siente como una herramienta, no como una web.
- **100% Material UI**, accesible por teclado y con `prefers-reduced-motion`.

![Biblioteca](docs/biblioteca.png)

<table>
<tr>
<td width="50%"><img src="docs/paleta.png" alt="Paleta de comandos"/></td>
<td width="50%" align="center"><img src="docs/movil.png" alt="Versión móvil" width="260"/></td>
</tr>
</table>

## 👥 Roles

| | Visitante | Usuario | Admin |
|---|:--:|:--:|:--:|
| Explorar y buscar | ✅ | ✅ | ✅ |
| Copiar prompts | 🔒 | ✅ | ✅ |
| Guardar favoritos y ver "Mi cuenta" | — | ✅ | ✅ |
| Sugerir recursos | — | ✅ | ✅ |
| Crear / editar / eliminar recursos | — | — | ✅ |
| Aprobar sugerencias y gestionar usuarios | — | — | ✅ |

## 🧱 Arquitectura

```mermaid
flowchart LR
  U[Navegador<br/>React + MUI] -->|fetch + JWT| A[API Express<br/>Render]
  A -->|SQL parametrizado| D[(PostgreSQL<br/>Neon)]
  V[Vercel] -. sirve .-> U
```

```
├── frontend/   React 19 + Vite + Material UI (Vercel)
├── server/     API Node + Express + PostgreSQL (Render + Neon)
└── docs/       capturas
```

## ⚡ Lighthouse

| | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|:--:|:--:|:--:|:--:|
| 🖥️ Escritorio | **100** | **100** | **100** | **100** |
| 📱 Móvil | ~90–94 | **100** | **100** | **100** |

> Medido sobre el build de producción. En móvil el rendimiento varía por ejecución (simulación de CPU 4× más lenta); lo que queda es el coste de React + MUI.

## 🛠️ Ponlo a correr en tu PC

Necesitas [Node 20+](https://nodejs.org) y una base PostgreSQL (la más fácil: [Neon](https://neon.tech), gratis).

```bash
# 1) Backend
cd server
npm install
cp .env.example .env      # rellena DATABASE_URL, JWT_SECRET y ADMIN_*
npm run migrate           # crea las tablas
npm run seed              # carga los 79 recursos y tu admin
npm run dev               # http://localhost:3000

# 2) Frontend (otra terminal)
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:3000
npm run dev
```

Guía detallada paso a paso (Neon, Render): [`server/README.md`](server/README.md).

## ☁️ Despliegue

| Parte | Servicio | Configuración |
|---|---|---|
| Base de datos | **Neon** | copia la *connection string* |
| API | **Render** | Root Directory `server` · Build `npm install` · Start `npm start` · variables `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS` |
| Front | **Vercel** | Root Directory `frontend` · variable `VITE_API_URL` = URL de Render |

## 🔐 Seguridad

- Contraseñas con **bcrypt**; sesiones con **JWT**; rol verificado en el servidor.
- SQL parametrizado, validación de datos, **rate-limit** en login, **helmet** y CORS restringido.
- Los secretos viven en `.env` (ignorado por git). Solo se publica `.env.example`.
- ⚠️ La recuperación de contraseña es una **demo** (usuario + correo). Un sistema real enviaría un enlace por email.

## 🤝 ¿Cómo puedes aportar a esta idea?

DevVault crece con la comunidad. Ideas que puedes tomar:

- 📝 **Aporta recursos**: crea tu cuenta y sugiere ese prompt, link o tool que usas todos los días.
- 🏷️ **Colecciones y etiquetas** compartibles (por ejemplo "Starter pack backend").
- 🗳️ **Votos y comentarios** para que suban los mejores prompts.
- 🔌 **Extensión de navegador / CLI** (`vault copy prompt/rubber-duck`) para usarlo sin salir del editor.
- 🌍 **Traducciones** y modo claro.
- ✉️ **Recuperación de contraseña real** con email.
- 🧪 Más tests (hay una suite de API con `node:test`).

Abre un *issue* o un *pull request*: toda contribución suma.

## 📄 Licencia

[MIT](LICENSE): úsalo, cámbialo y compártelo.

<div align="center">

Hecho con ☕ y `>_` para el proyecto de **SENA · ADS**.

</div>
