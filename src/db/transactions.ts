import { and, desc, eq, gte, isNotNull, isNull, lt } from "drizzle-orm";
import { randomUUID } from "expo-crypto";

import { db } from "./client";
import { type NewTransaction, transactions } from "./schema";

// Campi della categoria che servono a lista e tastierino.
const categoryColumns = { id: true, name: true, icon: true } as const;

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

// Spese di un mese, dalla più recente, con la loro categoria (anche se eliminata).
// Restituisce la query senza eseguirla: va passata a useLiveQuery, che la riesegue
// quando la tabella cambia. month va da 0 (gennaio) a 11, come in Date.
export function monthExpensesQuery(year: number, month: number) {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 1);

  return db.query.transactions.findMany({
    where: and(
      isNull(transactions.deletedAt),
      gte(transactions.occurredAt, start),
      lt(transactions.occurredAt, end),
    ),
    // A parità di momento, prima la registrata per ultima: ordine sempre stabile.
    orderBy: [desc(transactions.occurredAt), desc(transactions.createdAt)],
    with: { category: { columns: categoryColumns } },
  });
}

export type MonthExpense = Awaited<
  ReturnType<typeof monthExpensesQuery>
>[number];

// Al massimo una spesa qualsiasi, solo l'id: serve a sapere se ne esiste almeno una.
// Va passata a useLiveQuery. È un select e non findFirst, così finché non arriva
// la prima lettura i dati valgono [] e non undefined.
export function anyExpenseQuery() {
  return db
    .select({ id: transactions.id })
    .from(transactions)
    .where(isNull(transactions.deletedAt))
    .limit(1);
}

// Una spesa con la sua categoria, per precompilare il tastierino.
// undefined se non esiste o è stata eliminata.
export function getExpense(id: string) {
  return db.query.transactions
    .findFirst({
      where: and(eq(transactions.id, id), isNull(transactions.deletedAt)),
      with: { category: { columns: categoryColumns } },
    })
    .sync();
}

// Modifica solo i campi passati. false se la spesa non esiste o è stata eliminata.
export function updateExpense(
  id: string,
  changes: Partial<
    Pick<NewTransaction, "categoryId" | "amountCents" | "occurredAt">
  >,
): boolean {
  const result = db
    .update(transactions)
    .set({ ...changes, updatedAt: new Date() })
    .where(and(eq(transactions.id, id), isNull(transactions.deletedAt)))
    .run();

  return result.changes > 0;
}

// Soft delete: la riga resta, ma le query la escludono.
// È anche l'"Annulla" subito dopo aver salvato una spesa.
export function deleteExpense(id: string): boolean {
  const now = new Date();
  const result = db
    .update(transactions)
    .set({ deletedAt: now, updatedAt: now })
    .where(and(eq(transactions.id, id), isNull(transactions.deletedAt)))
    .run();

  return result.changes > 0;
}

// Annulla un'eliminazione.
export function restoreExpense(id: string): boolean {
  const result = db
    .update(transactions)
    .set({ deletedAt: null, updatedAt: new Date() })
    .where(and(eq(transactions.id, id), isNotNull(transactions.deletedAt)))
    .run();

  return result.changes > 0;
}

// PROVA: cancella davvero tutte le spese. Da togliere dopo la pulizia.
// Il where è sempre vero, ma serve: senza, SQLite svuota la tabella in un colpo
// solo senza notificare le righe, e useLiveQuery non si aggiornerebbe.
export function deleteAllExpenses() {
  db.delete(transactions).where(isNotNull(transactions.id)).run();
}
