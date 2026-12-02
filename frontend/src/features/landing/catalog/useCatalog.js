import { useContext } from "react";
import { CatalogContext } from "./CatalogContext";

export const useCatalog = () => {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog debe usarse dentro de un CatalogProvider");
  return ctx;
};
