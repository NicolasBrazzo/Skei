import { drizzle } from "drizzle-orm/expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";

import * as schema from "./schema";

// enableChangeListener is required for useLiveQuery to re-render on changes.
const expoDb = openDatabaseSync("skei.db", { enableChangeListener: true });

export const db = drizzle(expoDb, { schema });
