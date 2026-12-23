import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/style/global";
import {
  isSameMonth,
  type Month,
  monthLabel,
  monthOf,
  shiftMonth,
} from "@/utils/date";

type Props = {
  month: Month;
  today: Date;
  onChangeMonth: (month: Month) => void;
};

export const Header = ({ month, today, onChangeMonth }: Props) => {
  // Le spese future non esistono: ci si ferma al mese in corso.
  const isCurrent = isSameMonth(month, monthOf(today));

  return (
    <View style={styles.header}>
      <Text style={styles.logo}>Skei</Text>

      <View style={styles.selector}>
        <Pressable
          style={styles.arrow}
          onPress={() => onChangeMonth(shiftMonth(month, -1))}
          accessibilityRole="button"
          accessibilityLabel="Mese precedente"
        >
          <ChevronLeft size={20} color={colors.text} />
        </Pressable>

        <Text style={styles.month}>{monthLabel(month, today)}</Text>

        <Pressable
          style={styles.arrow}
          disabled={isCurrent}
          onPress={() => onChangeMonth(shiftMonth(month, 1))}
          accessibilityRole="button"
          accessibilityLabel="Mese successivo"
        >
          <ChevronRight
            size={20}
            color={isCurrent ? colors.border : colors.text}
          />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 16,
  },
  logo: {
    color: colors.text,
    fontSize: 20,
    fontFamily: fonts.bold,
  },
  selector: {
    flexDirection: "row",
    alignItems: "center",
  },
  // 44 punti: la dimensione minima di un'area toccabile secondo Apple.
  arrow: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  month: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.medium,
  },
});
