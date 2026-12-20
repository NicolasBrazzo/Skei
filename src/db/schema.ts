import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

// Colonne comuni: servono oggi per il soft delete e domani per la sincronizzazione.
const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  deletedAt: integer("deleted_at", { mode: "timestamp_ms" }),
};

// Anagrafica delle categorie, personalizzabili dall'utente.
export const categories = sqliteTable(
  "categories",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    icon: text("icon").notNull(),
    isFallback: integer("is_fallback", { mode: "boolean" })
      .notNull()
      .default(false),
    ...timestamps,
  },
  (t) => [
    // Una sola categoria di riserva ("Altro").
    uniqueIndex("categories_one_fallback")
      .on(t.isFallback)
      .where(sql`${t.isFallback} = 1`),
  ],
);

// Ordine delle categorie, deciso dalla pagina impostazioni.
// Le prime 6 per position vanno nel ventaglio.
export const categoryOrder = sqliteTable("category_order", {
  categoryId: text("category_id")
    .primaryKey()
    .references(() => categories.id),
  position: integer("position").notNull().unique(),
});

// I movimenti. Per l'MVP solo spese.
export const transactions = sqliteTable(
  "transactions",
  {
    id: text("id").primaryKey(), // UUID generato con expo-crypto
    type: text("type", { enum: ["income", "expense"] })
      .notNull()
      .default("expense"),
    amountCents: integer("amount_cents").notNull(), // 1,30 € = 130
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id),
    occurredAt: integer("occurred_at", { mode: "timestamp_ms" }).notNull(),
    ...timestamps,
  },
  (t) => [
    // typeof: SQLite accetterebbe anche decimali e testo in una colonna integer.
    check(
      "transactions_amount_positive",
      sql`typeof(${t.amountCents}) = 'integer' and ${t.amountCents} > 0`,
    ),
    index("transactions_occurred_at").on(t.occurredAt), // query per mese
    index("transactions_category").on(t.categoryId),
  ],
);

// Relazioni, per usare db.query con `with` (es. la spesa con la sua categoria).
export const categoriesRelations = relations(categories, ({ one, many }) => ({
  order: one(categoryOrder, {
    fields: [categories.id],
    references: [categoryOrder.categoryId],
  }),
  transactions: many(transactions),
}));

export const categoryOrderRelations = relations(categoryOrder, ({ one }) => ({
  category: one(categories, {
    fields: [categoryOrder.categoryId],
    references: [categories.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  category: one(categories, {
    fields: [transactions.categoryId],
    references: [categories.id],
  }),
}));

// Tipi pronti per il resto dell'app.
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type CategoryOrder = typeof categoryOrder.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
