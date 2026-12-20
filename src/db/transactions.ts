import { randomUUID } from "expo-crypto";

import { db } from "./client";
import { transactions } from "./schema";

// Unico punto da cui si registra una spesa. Restituisce l'id, che serve ad "Annulla".
export function addExpense(
  categoryId: string,
  amountCents: number,
  occurredAt: Date = new Date(),
): string {
  const id = randomUUID();
  const now = new Date();

  db.insert(transactions)
    .values({
      id,
      amountCents,
      categoryId,
      occurredAt,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  return id;
}
