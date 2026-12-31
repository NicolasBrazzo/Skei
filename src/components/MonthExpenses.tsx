import { router } from "expo-router";
import { useRef } from "react";
import { SectionList, StyleSheet, Text, View } from "react-native";
import type { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";

import { ExpenseRow } from "@/components/ExpenseRow";
import { FirstExpenseInvite } from "@/components/FirstExpenseInvite";
import { MonthChart } from "@/components/MonthChart";
import { useHasExpenses } from "@/hooks/useHasExpenses";
import { useMonthExpenses } from "@/hooks/useMonthExpenses";
import { colors, fonts } from "@/style/global";
import {
  dayLabel,
  groupByDay,
  inMonth,
  type Month,
  shiftMonth,
} from "@/utils/date";
import { formatCents } from "@/utils/money";

type Props = {
  month: Month;
  today: Date;
  onDeleteExpense: (id: string) => void;
};

// Totale, grafico e lista di un mese.
export const MonthExpenses = ({ month, today, onDeleteExpense }: Props) => {
  const { expenses, totalCents, isLoading, error } = useMonthExpenses(
    month.year,
    month.month,
  );
  // Solo per il confronto nel grafico: se la lettura fallisce, il confronto non c'è.
  const previousMonth = shiftMonth(month, -1);
  const previous = useMonthExpenses(previousMonth.year, previousMonth.month);
  // Nessuna spesa in tutto il database: è il primo avvio, si spiega il gesto.
  const hasExpenses = useHasExpenses();

  // Una sola riga aperta alla volta.
  const openRow = useRef<SwipeableMethods | null>(null);

  const closeOpenRow = () => {
    openRow.current?.close();
    openRow.current = null;
  };

  const handleOpen = (row: SwipeableMethods) => {
    if (openRow.current !== row) closeOpenRow();
    openRow.current = row;
  };

  // navigate e non push: un doppio tocco non apre due tastierini.
  const editExpense = (expenseId: string) =>
    router.navigate({ pathname: "/keypad", params: { expenseId } });

  if (error) {
    return <Text style={styles.message}>Errore: {error.message}</Text>;
  }

  return (
    <SectionList
      style={styles.list}
      contentContainerStyle={styles.content}
      sections={groupByDay(expenses)}
      onScrollBeginDrag={closeOpenRow}
      keyExtractor={(expense) => expense.id}
      renderItem={({ item }) => (
        <ExpenseRow
          expense={item}
          onEdit={() => editExpense(item.id)}
          onDelete={() => onDeleteExpense(item.id)}
          onOpen={handleOpen}
        />
      )}
      renderSectionHeader={({ section }) => (
        <Text style={styles.day}>{dayLabel(section.date, today)}</Text>
      )}
      ListHeaderComponent={
        <View style={styles.summary}>
          <Text style={styles.label}>Speso {inMonth(month)}</Text>
          {/* Lo spazio resta occupato, così la lista non salta dopo la lettura. */}
          <Text style={styles.total} numberOfLines={1} adjustsFontSizeToFit>
            {isLoading ? " " : formatCents(totalCents)}
          </Text>
          <MonthChart
            month={month}
            today={today}
            expenses={expenses}
            previousExpenses={previous.expenses}
            isLoading={isLoading || previous.isLoading}
          />
        </View>
      }
      ListEmptyComponent={
        isLoading || hasExpenses === undefined ? undefined : hasExpenses ? (
          <Text style={styles.message}>Nessuna spesa {inMonth(month)}</Text>
        ) : (
          <FirstExpenseInvite />
        )
      }
    />
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  summary: {
    paddingTop: 24,
    paddingBottom: 8,
  },
  label: {
    color: colors.textMuted,
    fontSize: 16,
    fontFamily: fonts.regular,
  },
  total: {
    color: colors.text,
    fontSize: 48,
    fontFamily: fonts.bold,
    fontVariant: ["tabular-nums"],
    marginBottom: 8,
  },
  // Su iOS l'intestazione resta in alto mentre si scorre: serve uno sfondo pieno.
  day: {
    backgroundColor: colors.background,
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.medium,
    paddingTop: 16,
    paddingBottom: 8,
  },
  message: {
    color: colors.textMuted,
    fontSize: 16,
    fontFamily: fonts.regular,
    paddingVertical: 16,
  },
});
