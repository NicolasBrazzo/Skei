import { eq } from "drizzle-orm";

import { db } from "./client";
import { categories } from "./schema";

// La categoria di riserva ("Altro"). Non si può eliminare, quindi c'è sempre dopo il seed.
export function getFallbackCategory() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.isFallback, true))
    .get();
}
