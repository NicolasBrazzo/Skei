import { StyleSheet, Text, View } from "react-native";

import { CategoryIcon } from "@/components/CategoryIcon";
import type { MonthExpense } from "@/db/transactions";
import { colors, fonts } from "@/style/global";
import { formatCents } from "@/utils/money";

type Props = {
  expense: MonthExpense;
};

export const ExpenseRow = ({ expense }: Props) => {
  return (
    <View style={styles.row}>
      <View style={styles.icon}>
        <CategoryIcon name={expense.category.icon} />
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {expense.category.name}
      </Text>
      <Text style={styles.amount}>{formatCents(expense.amountCents)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.regular,
  },
  amount: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.medium,
    fontVariant: ["tabular-nums"],
  },
});
