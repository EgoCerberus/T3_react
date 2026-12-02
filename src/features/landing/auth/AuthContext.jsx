import { createContext, useState } from "react";

export const AuthContext = createContext(null);

const USERS_STORAGE_KEY = "devvault_users_v1";
const SESSION_STORAGE_KEY = "devvault_session_v1";

const DEFAULT_USERS = [
  {
    username: "admin",
    email: "admin@devvault.local",
    password: "admin123",
    role: "admin",
  },
  {
    username: "usuario",
    email: "user@devvault.local",
    password: "user123",
    role: "user",
  },
];

export const AuthProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(USERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback a usuarios por defecto
    }
    return DEFAULT_USERS;
  });

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const persistUsers = (nextUsers) => {
    setUsers(nextUsers);
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
    } catch {
      // Ignorar errores de almacenamiento
    }
  };

  const persistSession = (nextUser) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  };

  const login = ({ identifier, password, role = "user" }) => {
    const cleanId = identifier.trim().toLowerCase();
    const found = users.find(
      (u) =>
        u.username.toLowerCase() === cleanId ||
        u.email.toLowerCase() === cleanId,
    );

    if (found) {
      if (password && found.password !== password) {
        return { ok: false, error: "Contraseña incorrecta." };
      }
      const sessionUser = {
        username: found.username,
        email: found.email,
        role: found.role || role,
      };
      persistSession(sessionUser);
      return { ok: true, user: sessionUser };
    }

    const fallbackUser = {
      username: identifier.trim().split("@")[0] || "dev",
      email: identifier.trim().includes("@")
        ? identifier.trim()
        : `${identifier.trim()}@devvault.local`,
      role,
    };
    persistSession(fallbackUser);
    return { ok: true, user: fallbackUser };
  };

  const register = ({ username, email, password, role = "user" }) => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    const exists = users.some(
      (u) =>
        u.username.toLowerCase() === cleanUsername.toLowerCase() ||
        u.email.toLowerCase() === cleanEmail,
    );

    if (exists) {
      return { ok: false, error: "Ese usuario o correo ya está registrado." };
    }

    const newUser = {
      username: cleanUsername,
      email: cleanEmail,
      password,
      role,
    };

    persistUsers([...users, newUser]);
    const sessionUser = {
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
    };
    persistSession(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const resetPassword = ({ username, email, newPassword }) => {
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    const index = users.findIndex(
      (u) =>
        u.username.toLowerCase() === cleanUsername &&
        u.email.toLowerCase() === cleanEmail,
    );

    if (index === -1) {
      return {
        ok: false,
        error: "No encontramos una cuenta con ese usuario y correo.",
      };
    }

    const updated = users.map((u, idx) =>
      idx === index ? { ...u, password: newPassword } : u,
    );
    persistUsers(updated);
    return { ok: true };
  };

  const logout = () => {
    persistSession(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, users, login, register, resetPassword, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};
