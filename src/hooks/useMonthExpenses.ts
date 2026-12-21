import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import { monthExpensesQuery } from "@/db/transactions";

// Spese e totale di un mese. Si aggiorna da solo quando cambia la tabella transactions.
// month va da 0 (gennaio) a 11, come in Date.
export function useMonthExpenses(year: number, month: number) {
  const { data, error, updatedAt } = useLiveQuery(
    monthExpensesQuery(year, month),
    [year, month],
  );

  const totalCents = data.reduce((sum, expense) => sum + expense.amountCents, 0);

  return {
    expenses: data,
    totalCents,
    // Finché la prima lettura non arriva, data è vuoto: evita di mostrare "nessuna spesa".
    isLoading: updatedAt === undefined && error === undefined,
    error,
  };
}
