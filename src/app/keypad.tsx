import { router, useLocalSearchParams } from "expo-router";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import Delete from "lucide-react-native/icons/delete";
import Trash2 from "lucide-react-native/icons/trash-2";
import X from "lucide-react-native/icons/x";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CategoryIcon } from "@/components/CategoryIcon";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { getFallbackCategory } from "@/db/categories";
import {
  addExpense,
  deleteExpense,
  getExpense,
  restoreExpense,
  updateExpense,
} from "@/db/transactions";
import { useActiveCategories } from "@/hooks/useActiveCategories";
import { useToast } from "@/hooks/useToast";
import { colors, fonts } from "@/style/global";
import { dayLabel, timeLabel } from "@/utils/date";
import {
  formatAmountInput,
  pressAmountKey,
  toAmountInput,
  toCents,
} from "@/utils/money";

// I tasti riga per riga. "del" è il tasto per cancellare.
const KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [",", "0", "del"],
];

const KEY_LABELS: Record<string, string> = { ",": "Virgola", del: "Cancella" };

export default function KeyPad() {
  // Il gesto passerà la categoria scelta nel ventaglio; senza, si parte da "Altro".
  // I parametri di Expo Router arrivano sempre come stringhe, come i query param.
  const params = useLocalSearchParams<{
    categoryId?: string;
    expenseId?: string;
  }>();
  // Con expenseId si modifica una spesa esistente. Si legge una volta sola,
  // all'apertura: serve solo a precompilare.
  const [expense] = useState(() =>
    params.expenseId ? getExpense(params.expenseId) : undefined,
  );
  const [categoryId, setCategoryId] = useState(
    () => expense?.categoryId ?? params.categoryId ?? getFallbackCategory()?.id,
  );
  const [pickingCategory, setPickingCategory] = useState(false);
  const { categories } = useActiveCategories();
  // Una categoria eliminata non è tra le attive: nome e icona li dà la spesa.
  const category =
    categories.find((c) => c.id === categoryId) ??
    (expense?.categoryId === categoryId ? expense?.category : undefined);

  // La data di una spesa nuova è il momento in cui si apre il tastierino,
  // cioè quando si è pagato. In modifica resta quella della spesa.
  const [now] = useState(() => new Date());
  const occurredAt = expense?.occurredAt ?? now;

  // Il testo come lo si scrive ("1,3"); in centesimi solo per salvare.
  const [input, setInput] = useState(() =>
    expense ? toAmountInput(expense.amountCents) : "0",
  );
  const cents = toCents(input);

  const pressKey = (key: string) => {
    setInput((prev) => pressAmountKey(prev, key));
  };

  const { showToast } = useToast();

  // Mentre il foglio si chiude i tasti rispondono ancora: senza questo blocco
  // un doppio tocco su Salva registrerebbe due spese. È un ref e non uno stato
  // perché deve valere subito, senza aspettare un nuovo render.
  const closing = useRef(false);

  const save = () => {
    if (closing.current || !category || cents === 0) return;
    closing.current = true;

    if (expense) {
      updateExpense(expense.id, {
        categoryId: category.id,
        amountCents: cents,
      });
    } else {
      const id = addExpense(category.id, cents, occurredAt);
      showToast("Spesa salvata", () => deleteExpense(id));
    }
    router.back();
  };

  // La conferma sta qui e non nella home, che è coperta dal foglio.
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const remove = () => {
    if (closing.current || !expense) return;
    closing.current = true;

    deleteExpense(expense.id);
    showToast("Spesa eliminata", () => restoreExpense(expense.id));
    router.back();
  };

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    router.back();
  };

  return (
    // Nel foglio modale l'alto è già sotto la barra di stato: serve solo il margine in basso.
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.close}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel="Chiudi"
        >
          <X size={24} color={colors.text} />
        </Pressable>

        <Pressable
          style={styles.category}
          onPress={() => setPickingCategory((open) => !open)}
          accessibilityRole="button"
          accessibilityLabel="Cambia categoria"
        >
          {category && <CategoryIcon name={category.icon} size={18} />}
          <Text style={styles.categoryName}>{category?.name ?? " "}</Text>
          <ChevronDown size={16} color={colors.textMuted} />
        </Pressable>

        {expense ? (
          <Pressable
            style={styles.close}
            onPress={() => setConfirmingDelete(true)}
            accessibilityRole="button"
            accessibilityLabel="Elimina spesa"
          >
            <Trash2 size={22} color={colors.text} />
          </Pressable>
        ) : (
          // Stessa larghezza del tasto chiudi: tiene la categoria al centro.
          <View style={styles.close} />
        )}
      </View>

      {/* Tutte le categorie attive, anche quelle fuori dal ventaglio. */}
      {pickingCategory && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.picker}
          contentContainerStyle={styles.pickerContent}
        >
          {categories.map((c) => {
            const selected = c.id === categoryId;
            return (
              <Pressable
                key={c.id}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => {
                  setCategoryId(c.id);
                  setPickingCategory(false);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <CategoryIcon
                  name={c.icon}
                  size={16}
                  color={selected ? colors.onAccent : colors.text}
                />
                <Text
                  style={[styles.chipText, selected && styles.chipTextSelected]}
                >
                  {c.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Numero */}
      <View style={styles.display}>
        <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
          {formatAmountInput(input)}
        </Text>
        <Text style={styles.date}>
          {dayLabel(occurredAt, now)}, {timeLabel(occurredAt)}
        </Text>
      </View>

      {/* Tastierino */}
      <View style={styles.pad}>
        {KEYS.map((row) => (
          <View key={row.join()} style={styles.row}>
            {row.map((key) => {
              // disabled va sul Pressable, che riceve il tocco, non sull'icona.
              const disabled = key === "del" && input === "0";
              return (
                <Pressable
                  key={key}
                  style={({ pressed }) => [
                    styles.key,
                    pressed && styles.pressed,
                  ]}
                  disabled={disabled}
                  onPress={() => pressKey(key)}
                  // Tenendo premuto cancella si azzera tutto l'importo.
                  onLongPress={key === "del" ? () => setInput("0") : undefined}
                  accessibilityRole="button"
                  accessibilityLabel={KEY_LABELS[key] ?? key}
                >
                  {key === "del" ?
                    <Delete
                      size={26}
                      color={disabled ? colors.border : colors.text}
                    />
                  : <Text style={styles.keyText}>{key}</Text>}
                </Pressable>
              );
            })}
          </View>
        ))}

        <Pressable
          style={({ pressed }) => [
            styles.save,
            cents === 0 && styles.saveDisabled,
            pressed && styles.pressed,
          ]}
          disabled={cents === 0 || !category}
          onPress={save}
          accessibilityRole="button"
        >
          <Text
            style={[styles.saveText, cents === 0 && styles.saveTextDisabled]}
          >
            Salva
          </Text>
        </Pressable>
      </View>

      {confirmingDelete && (
        <ConfirmDialog
          message="Sei sicuro di voler eliminare la spesa?"
          onConfirm={remove}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  // 44 punti: la dimensione minima di un'area toccabile secondo Apple.
  close: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  category: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryName: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.medium,
  },
  // Lo ScrollView orizzontale si allarga fino al bordo, oltre il padding della schermata.
  picker: {
    flexGrow: 0,
    marginHorizontal: -16,
    marginTop: 12,
  },
  pickerContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.text,
    fontSize: 15,
    fontFamily: fonts.medium,
  },
  chipTextSelected: {
    color: colors.onAccent,
  },
  // Occupa lo spazio libero e centra l'importo tra header e tasti.
  display: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  amount: {
    color: colors.text,
    fontSize: 64,
    fontFamily: fonts.bold,
    fontVariant: ["tabular-nums"],
  },
  date: {
    color: colors.textMuted,
    fontSize: 16,
    fontFamily: fonts.regular,
  },
  pad: {
    gap: 10,
    paddingBottom: 8,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  key: {
    flex: 1,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  // In React Native non c'è :active: lo stato premuto arriva da Pressable.
  pressed: {
    opacity: 0.6,
  },
  keyText: {
    color: colors.text,
    fontSize: 28,
    fontFamily: fonts.medium,
    fontVariant: ["tabular-nums"],
  },
  save: {
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
    marginTop: 6,
  },
  // A zero non c'è niente da salvare: il tasto si spegne e il lime sparisce.
  saveDisabled: {
    backgroundColor: colors.surface,
  },
  saveText: {
    color: colors.onAccent,
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  saveTextDisabled: {
    color: colors.textMuted,
  },
});
