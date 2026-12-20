import { randomUUID } from "expo-crypto";

import { db } from "./client";
import { categories, categoryOrder } from "./schema";

const INITIAL_CATEGORIES = [
  { name: "Casa", icon: "house", isFallback: false },
  { name: "Spesa", icon: "shopping-cart", isFallback: false },
  { name: "Cibo", icon: "utensils", isFallback: false },
  { name: "Trasporti", icon: "car", isFallback: false },
  { name: "Svago", icon: "gamepad-2", isFallback: false },
  { name: "Altro", icon: "ellipsis", isFallback: true },
];

export function seedCategories() {
  db.transaction((tx) => {
    const existing = tx.select().from(categories).limit(1).get();
    if (existing) return;

    const now = new Date();
    const rows = INITIAL_CATEGORIES.map((category) => ({
      ...category,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    }));

    tx.insert(categories).values(rows).run();
    tx.insert(categoryOrder)
      .values(rows.map((row, position) => ({ categoryId: row.id, position })))
      .run();
  });
}
