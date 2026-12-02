import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { api, getToken, setToken } from "../../../api/client";

export const AuthContext = createContext(null);

// Convierte una petición en { ok, ...datos } o { ok:false, error } para que los
// formularios no tengan que usar try/catch.
const safe = async (fn) => {
  try {
    return { ok: true, ...(await fn()) };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // true mientras averiguamos si la sesión guardada sigue siendo válida
  const [loading, setLoading] = useState(() => !!getToken());

  // Al abrir la página: si hay token guardado, pedimos al servidor quién es.
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    api
      .get("/auth/me")
      .then((r) => !cancelled && setUser(r.user))
      .catch((e) => {
        // Token inválido/expirado → cerrar sesión. Si fue un fallo de red, no.
        if (e.status === 401 || e.status === 403) setToken(null);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const startSession = ({ token, user: u }) => {
    setToken(token);
    setUser(u);
    return { user: u };
  };

  const login = useCallback(
    ({ identifier, password }) =>
      safe(async () => startSession(await api.post("/auth/login", { identifier, password }))),
    [],
  );

  const register = useCallback(
    ({ username, email, password }) =>
      safe(async () => startSession(await api.post("/auth/register", { username, email, password }))),
    [],
  );

  const resetPassword = useCallback(
    ({ username, email, newPassword }) =>
      safe(() => api.post("/auth/reset-password", { username, email, newPassword })),
    [],
  );

  const updateProfile = useCallback(
    ({ username, email }) =>
      safe(async () => {
        const r = await api.patch("/auth/me", { username, email });
        setUser(r.user);
        return r;
      }),
    [],
  );

  const changePassword = useCallback(
    ({ currentPassword, newPassword }) =>
      safe(() => api.patch("/auth/password", { currentPassword, newPassword })),
    [],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, resetPassword, updateProfile, changePassword, logout }),
    [user, loading, login, register, resetPassword, updateProfile, changePassword, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
