import Pencil from "lucide-react-native/icons/pencil";
import Trash2 from "lucide-react-native/icons/trash-2";
import { useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Swipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";

import { CategoryIcon } from "@/components/CategoryIcon";
import type { MonthExpense } from "@/db/transactions";
import { colors, fonts } from "@/style/global";
import { formatCents } from "@/utils/money";

type Props = {
  expense: MonthExpense;
  onEdit: () => void;
  onDelete: () => void;
  // Avvisa la lista che questa riga si sta aprendo, così chiude quella aperta prima.
  onOpen: (row: SwipeableMethods) => void;
};

// Scorrendo la riga verso sinistra compaiono modifica ed elimina.
export const ExpenseRow = ({ expense, onEdit, onDelete, onOpen }: Props) => {
  const swipeable = useRef<SwipeableMethods>(null);

  const closeThen = (action: () => void) => () => {
    swipeable.current?.close();
    action();
  };

  return (
    <Swipeable
      ref={swipeable}
      overshootRight={false}
      onSwipeableWillOpen={() => {
        if (swipeable.current) onOpen(swipeable.current);
      }}
      renderRightActions={() => (
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            onPress={closeThen(onEdit)}
            accessibilityRole="button"
            accessibilityLabel="Modifica spesa"
          >
            <Pencil size={20} color={colors.text} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            onPress={closeThen(onDelete)}
            accessibilityRole="button"
            accessibilityLabel="Elimina spesa"
          >
            <Trash2 size={20} color={colors.text} />
          </Pressable>
        </View>
      )}
    >
      {/* Con VoiceOver lo swipe non si può fare: le azioni si scelgono dal rotore. */}
      <View
        style={styles.row}
        accessible
        accessibilityActions={[
          { name: "edit", label: "Modifica" },
          { name: "delete", label: "Elimina" },
        ]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === "edit") onEdit();
          if (nativeEvent.actionName === "delete") onDelete();
        }}
      >
        <View style={styles.icon}>
          <CategoryIcon name={expense.category.icon} />
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {expense.category.name}
        </Text>
        <Text style={styles.amount}>{formatCents(expense.amountCents)}</Text>
      </View>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  // I pulsanti stanno fermi dietro la riga: lo sfondo pieno li copre finché è chiusa.
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    backgroundColor: colors.background,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 12,
  },
  action: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.6,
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
