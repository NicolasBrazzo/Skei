import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import { anyExpenseQuery } from "@/db/transactions";

// true se esiste almeno una spesa (non eliminata), undefined finché non lo sa
// o se la lettura fallisce. Si aggiorna da solo: dopo la prima spesa diventa true.
export function useHasExpenses(): boolean | undefined {
  const { data, error, updatedAt } = useLiveQuery(anyExpenseQuery());

  if (error || updatedAt === undefined) return undefined;
  return data.length > 0;
}
