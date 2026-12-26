import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { Header } from "@/components/Header";
import { MonthExpenses } from "@/components/MonthExpenses";
import { Toast } from "@/components/Toast";
import { getFallbackCategory } from "@/db/categories";
import { addExpense } from "@/db/transactions";
import { useToday } from "@/hooks/useToday";
import { colors } from "@/style/global";
import { isSameMonth, type Month, monthOf } from "@/utils/date";

export default function Home() {
  const today = useToday();
  const currentMonth = monthOf(today);

  // null vuol dire "mese in corso": il primo del mese la home passa da sola a quello nuovo.
  const [pickedMonth, setPickedMonth] = useState<Month | null>(null);
  const month = pickedMonth ?? currentMonth;

  const changeMonth = (next: Month) =>
    setPickedMonth(isSameMonth(next, currentMonth) ? null : next);

  // PROVA: da togliere quando ci sarà il tastierino.
  const addTestExpense = () => {
    const category = getFallbackCategory();
    if (!category) return;
    addExpense(category.id, Math.floor(Math.random() * 5000) + 1);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Header month={month} today={today} onChangeMonth={changeMonth} />

      <View style={styles.main}>
        {/* useLiveQuery tiene i dati vecchi finché non arrivano i nuovi: con key si riparte
            da zero, e il totale di un mese non compare mai sotto il nome di un altro. */}
        <MonthExpenses
          key={`${month.year}-${month.month}`}
          month={month}
          today={today}
        />
        <Toast />
      </View>

      {/* PROVA: i due pulsanti lasceranno il posto al blob. */}
      <View style={styles.actions}>
        <Button title="Spesa di prova" onPress={addTestExpense} />
        <Button title="Tastierino" onPress={() => router.navigate("/keypad")} />
      </View>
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
