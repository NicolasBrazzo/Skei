import { Button } from "@/components/Button";
import { Header } from "@/components/Header";
import { getFallbackCategory } from "@/db/categories";
import { addExpense } from "@/db/transactions";
import { useMonthExpenses } from "@/hooks/useMonthExpenses";
import { colors } from "@/style/global";
import { formatCents } from "@/utils/money";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Home() {
  const now = new Date();
  const { expenses, totalCents, isLoading, error } = useMonthExpenses(
    now.getFullYear(),
    now.getMonth(),
  );

  // PROVA: da togliere quando ci sarà il tastierino.
  const addTestExpense = () => {
    const category = getFallbackCategory();
    if (!category) return;
    addExpense(category.id, Math.floor(Math.random() * 5000) + 1);
  };

  if (error) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={styles.text}>Errore: {error.message}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <Header />

      <View>
        <Text style={styles.text}>Speso a dicembre</Text>
        {/* In centesimi finché non c'è la formattazione */}
        <Text style={styles.text}>{formatCents(totalCents)}</Text>
      </View>

      <ScrollView>
        {!isLoading && expenses.length === 0 && (
          <Text style={styles.muted}>Nessuna spesa questo mese</Text>
        )}
        {expenses.map((expense) => (
          <View key={expense.id} style={styles.row}>
            <Text style={styles.text}>{expense.category.name}</Text>
            <Text style={styles.text}>{expense.amountCents}</Text>
          </View>
        ))}
      </ScrollView>

      <Button title="Aggiungi spesa di prova" onPress={addTestExpense} />
    </SafeAreaView>
  );
}

// Stili minimi, solo per leggere i dati durante la prova.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    gap: 16,
  },
  text: {
    color: colors.text,
  },
  muted: {
    color: colors.textMuted,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
});
