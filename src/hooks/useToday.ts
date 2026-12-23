import { useEffect, useState } from "react";
import { AppState } from "react-native";

import { isSameDay } from "@/utils/date";

// La data di oggi. iOS tiene l'app sospesa anche per giorni senza riavviarla:
// quando torna in primo piano si controlla se il giorno è cambiato.
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      const now = new Date();
      setToday((current) => (isSameDay(current, now) ? current : now));
    });

    return () => subscription.remove();
  }, []);

  return today;
}
