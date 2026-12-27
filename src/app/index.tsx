import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Blob } from "@/components/Blob";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Header } from "@/components/Header";
import { MonthExpenses } from "@/components/MonthExpenses";
import { Toast } from "@/components/Toast";
import {
  deleteAllExpenses,
  deleteExpense,
  restoreExpense,
} from "@/db/transactions";
import { useToast } from "@/hooks/useToast";
import { useToday } from "@/hooks/useToday";
import { colors } from "@/style/global";
import { isSameMonth, type Month, monthOf } from "@/utils/date";

export default function Home() {
  const today = useToday();
  const { showToast } = useToast();
  const currentMonth = monthOf(today);

  // null vuol dire "mese in corso": il primo del mese la home passa da sola a quello nuovo.
  const [pickedMonth, setPickedMonth] = useState<Month | null>(null);
  const month = pickedMonth ?? currentMonth;

  const changeMonth = (next: Month) =>
    setPickedMonth(isSameMonth(next, currentMonth) ? null : next);

  // navigate e non push: due rilasci ravvicinati non aprono due tastierini.
  const openKeypad = (categoryId?: string) =>
    router.navigate({
      pathname: "/keypad",
      params: categoryId ? { categoryId } : {},
    });

  // PROVA: da togliere dopo aver svuotato il database.
  const [clearing, setClearing] = useState(false);

  // La spesa di cui si è chiesta l'eliminazione, in attesa di conferma.
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const confirmDelete = () => {
    if (deletingId === null) return;
    deleteExpense(deletingId);
    showToast("Spesa eliminata", () => restoreExpense(deletingId));
    setDeletingId(null);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <Header month={month} today={today} onChangeMonth={changeMonth} />

      <View style={styles.main}>
        {/* useLiveQuery tiene i dati vecchi finché non arrivano i nuovi: con key si riparte
            da zero, e il totale di un mese non compare mai sotto il nome di un altro. */}
        <MonthExpenses
          key={`${month.year}-${month.month}`}
          month={month}
          today={today}
          onDeleteExpense={setDeletingId}
        />
        <Toast />
      </View>

      {/* PROVA: da togliere dopo aver svuotato il database. */}
      <View style={styles.actions}>
        <Button title="Svuota spese" onPress={() => setClearing(true)} />
      </View>

      <Blob onSelect={openKeypad} />

      {deletingId !== null && (
        <ConfirmDialog
          message="Sei sicuro di voler eliminare la spesa?"
          onConfirm={confirmDelete}
          onCancel={() => setDeletingId(null)}
        />
      )}

      {/* PROVA: da togliere dopo aver svuotato il database. */}
      {clearing && (
        <ConfirmDialog
          message="Cancellare tutte le spese? Non si può annullare."
          onConfirm={() => {
            deleteAllExpenses();
            setClearing(false);
          }}
          onCancel={() => setClearing(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  main: {
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 8,
  },
});
