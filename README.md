# DEVVAULT — biblioteca de PROMPTS, LINKS & TOOLS para devs

Biblioteca web con **79 recursos** listos para usar: prompts con `{{variables}}`,
documentación/links y herramientas de descarga. React 19 + Vite + Material UI.

## Qué incluye
- **Hero** con terminal animada, contadores y filtros por tipo.
- **Paleta de comandos** (`Ctrl/Cmd + K`) y atajo `/` para filtrar.
- **Filtros por categoría** (#Git, #Web3, #IA…), orden A→Z y **Guardados** (favoritos en localStorage).
- **Tarjetas de prompt** con resaltado de variables, "ver completo" y copiado al portapapeles.
- **Roles**: `admin` puede añadir/eliminar recursos; `user` puede copiar; visitante solo explora.
- Responsive, accesible por teclado y respeta `prefers-reduced-motion`.

## Cuentas de demo
| Rol   | Usuario  | Contraseña |
|-------|----------|------------|
| admin | admin    | admin123   |
| user  | usuario  | user123    |

## Scripts
```bash
npm install
npm run dev      # desarrollo
npm run build    # producción
npm run lint
```

## Estructura
```
src/features/landing/
  data/catalog.js        ← catálogo base (edita aquí para añadir recursos)
  data/typeMeta.js       ← colores/íconos por tipo
  components/
    VaultHero/  ResourceCard/  CommandPalette/
    VaultDashboard/  VaultHeader/  LoginBox/  RegisterBox/  RecoverBox/
  auth/                  ← AuthContext (roles en localStorage)
```

## Backend
La API (Express + PostgreSQL en Neon) está en la carpeta [`backend/`](server/README.md),
con guía paso a paso para crear la base, correrla y desplegarla.
