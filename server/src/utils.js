// Pequeñas funciones de validación compartidas por las rutas.

export const TYPES = ["PROMPT", "LINK", "TOOL"];

export const isHttpUrl = (str) => {
  try {
    const u = new URL(str);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

export const parseId = (raw) => {
  const n = Number.parseInt(raw, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const str = (v) => (typeof v === "string" ? v.trim() : "");

/**
 * Valida y limpia los datos de un recurso (item o sugerencia).
 * Devuelve { data } si todo está bien, o { error } con el motivo.
 */
export const cleanItem = (body = {}) => {
  const type = str(body.type).toUpperCase();
  const title = str(body.title);
  const tag = str(body.tag) || "Recurso";
  const summary = str(body.summary) || "Recurso útil para desarrollo.";
  const value = str(body.value);

  if (!TYPES.includes(type)) return { error: "El tipo debe ser PROMPT, LINK o TOOL." };
  if (!title || title.length > 120) return { error: "El nombre es obligatorio (máx. 120 caracteres)." };
  if (tag.length > 40) return { error: "La categoría es muy larga (máx. 40)." };
  if (summary.length > 300) return { error: "La descripción es muy larga (máx. 300)." };
  if (!value) return { error: "El contenido (prompt o URL) es obligatorio." };
  if (value.length > 8000) return { error: "El contenido es muy largo (máx. 8000)." };
  if (type !== "PROMPT" && !isHttpUrl(value)) {
    return { error: "Para LINK y TOOL el contenido debe ser una URL http(s) válida." };
  }
  return { data: { type, title, tag, summary, value } };
};

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 254;

export const cleanCredentials = ({ username, email, password }) => {
  const u = str(username);
  const e = str(email).toLowerCase();
  if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(u)) {
    return { error: "El usuario debe tener 3-30 caracteres (letras, números, _ . -)." };
  }
  if (!isEmail(e)) return { error: "El correo no es válido." };
  const pwdError = checkPassword(password);
  if (pwdError) return { error: pwdError };
  return { data: { username: u, email: e, password } };
};

export const checkPassword = (password) => {
  if (typeof password !== "string" || password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }
  if (password.length > 72) return "La contraseña es muy larga (máx. 72).";
  return null;
};

export const publicUser = (u) => ({
  id: u.id,
  username: u.username,
  email: u.email,
  role: u.role,
  isActive: u.is_active,
  createdAt: u.created_at,
});

export const publicItem = (r) => ({
  id: r.id,
  type: r.type,
  tag: r.tag,
  title: r.title,
  summary: r.summary,
  value: r.value,
});
