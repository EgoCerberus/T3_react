import { createContext, startTransition, useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../../api/client";
import { useAuth } from "../auth/useAuth";

export const CatalogContext = createContext(null);

const safe = async (fn) => {
  try {
    return { ok: true, ...(await fn()) };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

/**
 * Guarda en memoria los recursos y los favoritos del usuario, y los mantiene
 * sincronizados con la API. Así Dashboard, Mi cuenta y Admin comparten los mismos datos.
 */
export const CatalogProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id;

  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState("");
  const [favIds, setFavIds] = useState(() => new Set());

  const loadItems = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const r = await api.get("/items");
      startTransition(() => {
        setItems(r.items);
        setStatus("ready");
      });
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // Cada vez que cambia la sesión, recargamos los favoritos de ese usuario.
  useEffect(() => {
    if (!userId) {
      setFavIds(new Set());
      return;
    }
    let cancelled = false;
    api
      .get("/favorites")
      .then((r) => !cancelled && setFavIds(new Set(r.ids)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const toggleFav = useCallback(
    async (id) => {
      const had = favIds.has(id);
      const flip = (add) =>
        setFavIds((prev) => {
          const next = new Set(prev);
          if (add) next.add(id);
          else next.delete(id);
          return next;
        });

      flip(!had); // actualiza la pantalla al instante...
      try {
        if (had) await api.delete(`/favorites/${id}`);
        else await api.put(`/favorites/${id}`);
        return { ok: true };
      } catch (e) {
        flip(had); // ...y si el servidor falla, deshace el cambio
        return { ok: false, error: e.message };
      }
    },
    [favIds],
  );

  const addItem = useCallback(
    (data) =>
      safe(async () => {
        const r = await api.post("/items", data);
        setItems((prev) => [r.item, ...prev]);
        return r;
      }),
    [],
  );

  const updateItem = useCallback(
    (id, data) =>
      safe(async () => {
        const r = await api.put(`/items/${id}`, data);
        setItems((prev) => prev.map((i) => (i.id === id ? r.item : i)));
        return r;
      }),
    [],
  );

  const removeItem = useCallback(
    (id) =>
      safe(async () => {
        await api.delete(`/items/${id}`);
        setItems((prev) => prev.filter((i) => i.id !== id));
        setFavIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        return {};
      }),
    [],
  );

  const value = useMemo(
    () => ({ items, status, error, loadItems, favIds, toggleFav, addItem, updateItem, removeItem }),
    [items, status, error, loadItems, favIds, toggleFav, addItem, updateItem, removeItem],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};
