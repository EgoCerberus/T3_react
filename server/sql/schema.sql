-- Esquema de DEVVAULT (PostgreSQL / Neon).
-- Es seguro correrlo varias veces: usa IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      TEXT        NOT NULL,
  email         TEXT        NOT NULL,
  password_hash TEXT        NOT NULL,
  role          TEXT        NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  is_active     BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Usuario y correo únicos sin importar mayúsculas/minúsculas.
CREATE UNIQUE INDEX IF NOT EXISTS users_username_uq ON users (lower(username));
CREATE UNIQUE INDEX IF NOT EXISTS users_email_uq    ON users (lower(email));

CREATE TABLE IF NOT EXISTS items (
  id         SERIAL PRIMARY KEY,
  type       TEXT        NOT NULL CHECK (type IN ('PROMPT', 'LINK', 'TOOL')),
  tag        TEXT        NOT NULL DEFAULT 'Recurso',
  title      TEXT        NOT NULL,
  summary    TEXT        NOT NULL DEFAULT '',
  value      TEXT        NOT NULL,
  created_by INTEGER     REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS items_type_idx ON items (type);

-- Favoritos: un usuario guarda muchos items y un item lo guardan muchos usuarios.
CREATE TABLE IF NOT EXISTS favorites (
  user_id    INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id    INTEGER     NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_id)
);

-- Sugerencias de usuarios: quedan "pending" hasta que un admin las revise.
CREATE TABLE IF NOT EXISTS suggestions (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT        NOT NULL CHECK (type IN ('PROMPT', 'LINK', 'TOOL')),
  tag         TEXT        NOT NULL DEFAULT 'Recurso',
  title       TEXT        NOT NULL,
  summary     TEXT        NOT NULL DEFAULT '',
  value       TEXT        NOT NULL,
  status      TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note  TEXT,
  reviewed_by INTEGER     REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS suggestions_status_idx ON suggestions (status);
