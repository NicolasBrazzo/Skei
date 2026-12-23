import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import { activeCategoriesQuery, FAN_SIZE } from "@/db/categories";

// Categorie attive in ordine (per il tastierino) e le prime FAN_SIZE (per il ventaglio).
// Si aggiorna da solo quando cambia la tabella categories.
export function useActiveCategories() {
  const { data, error, updatedAt } = useLiveQuery(activeCategoriesQuery());

  return {
    categories: data,
    fanCategories: data.slice(0, FAN_SIZE),
    // Finché la prima lettura non arriva, data è vuoto.
    isLoading: updatedAt === undefined && error === undefined,
    error,
  };
}
