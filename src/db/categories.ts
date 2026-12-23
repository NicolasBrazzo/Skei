import { asc, eq, isNull } from "drizzle-orm";

import { db } from "./client";
import { categories, categoryOrder } from "./schema";

// Quante categorie entrano nel ventaglio: le prime per position.
export const FAN_SIZE = 6;

// Campi che servono a ventaglio, tastierino e lista.
const categoryColumns = {
  id: categories.id,
  name: categories.name,
  icon: categories.icon,
  isFallback: categories.isFallback,
};

// Categorie attive, nell'ordine scelto dall'utente. La join con category_order
// basta a escludere le eliminate (la loro riga d'ordine viene rimossa);
// il filtro su deletedAt è una seconda garanzia.
// Restituisce la query senza eseguirla: va passata a useLiveQuery, oppure si
// esegue subito con .all() (vedi getActiveCategories).
//
// Limite di useLiveQuery: ascolta solo la tabella del from, cioè categories.
// Aggiunte, rinomine ed eliminazioni toccano categories e aggiornano la lista;
// un riordino tocca solo category_order e no. Quando ci saranno le impostazioni
// andrà gestito (ad esempio aggiornando updatedAt delle categorie al riordino).
export function activeCategoriesQuery() {
  return db
    .select(categoryColumns)
    .from(categories)
    .innerJoin(categoryOrder, eq(categoryOrder.categoryId, categories.id))
    .where(isNull(categories.deletedAt))
    .orderBy(asc(categoryOrder.position));
}

export type ActiveCategory = Awaited<
  ReturnType<typeof activeCategoriesQuery>
>[number];

// Come activeCategoriesQuery, ma eseguita subito.
export function getActiveCategories(): ActiveCategory[] {
  return activeCategoriesQuery().all();
}

// Una categoria per id, anche se eliminata: lo storico e la modifica di una
// spesa vecchia devono poterne mostrare nome e icona. undefined se non esiste.
export function getCategory(id: string) {
  return db
    .select({ ...categoryColumns, deletedAt: categories.deletedAt })
    .from(categories)
    .where(eq(categories.id, id))
    .get();
}

// La categoria di riserva ("Altro"). Non si può eliminare, quindi c'è sempre dopo il seed.
export function getFallbackCategory() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.isFallback, true))
    .get();
}
