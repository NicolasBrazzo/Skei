import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { useEffect, useState } from "react";

import { db } from "@/db/client";
import { seedCategories } from "@/db/seed";
import migrations from "../../drizzle/migrations";

type State = { ready: boolean; error: Error | null };

// Prepara il database all'avvio: prima le migrazioni, poi le categorie iniziali.
// Sostituisce useMigrations di Drizzle, che segnala la fine delle migrazioni
// ma costringerebbe a fare il seed in un secondo effetto.
export function useDatabase(): State {
  const [state, setState] = useState<State>({ ready: false, error: null });

  useEffect(() => {
    let cancelled = false;

    migrate(db, migrations)
      .then(() => {
        seedCategories();
        if (!cancelled) setState({ ready: true, error: null });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          ready: false,
          error: error instanceof Error ? error : new Error(String(error)),
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
