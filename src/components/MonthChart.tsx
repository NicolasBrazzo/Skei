import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";

import type { MonthExpense } from "@/db/transactions";
import { colors, fonts } from "@/style/global";
import { cumulativeByDay, linePath } from "@/utils/chart";
import {
  daysInMonth,
  inMonth,
  isSameMonth,
  type Month,
  monthLabel,
  monthOf,
  shiftMonth,
  shortDate,
} from "@/utils/date";
import { formatCents } from "@/utils/money";

const HEIGHT = 124;
const DOT_RADIUS = 6;
const BASELINE = HEIGHT - DOT_RADIUS;
const LABEL_WIDTH = 56;
const DASH = "4 5";

type Props = {
  month: Month;
  today: Date;
  expenses: MonthExpense[];
  previousExpenses: MonthExpense[];
  isLoading: boolean;
};

// Come cresce la spesa durante il mese, con il mese precedente tratteggiato sotto.
export const MonthChart = ({
  month,
  today,
  expenses,
  previousExpenses,
  isLoading,
}: Props) => {
  // SVG ragiona in punti, non in percentuali: la larghezza si conosce solo dopo
  // il layout. In React Native la comunica onLayout, non esiste getBoundingClientRect.
  const [width, setWidth] = useState(0);

  const previousMonth = shiftMonth(month, -1);
  const isCurrent = isSameMonth(month, monthOf(today));
  const days = daysInMonth(month);
  const lastDay = isCurrent ? today.getDate() : days;

  const totals = cumulativeByDay(expenses, lastDay);
  // Se il mese precedente è più lungo, i giorni in più contano nell'ultimo.
  const previousTotals = cumulativeByDay(
    previousExpenses,
    Math.min(days, daysInMonth(previousMonth)),
  );
  const total = totals[totals.length - 1];
  const previousTotal = previousTotals[previousTotals.length - 1];
  const hasPrevious = previousTotal > 0;

  // Il pallino sporge dal suo punto: ai bordi serve spazio per il raggio.
  const xOf = (day: number) =>
    DOT_RADIUS + ((day - 1) / (days - 1)) * (width - DOT_RADIUS * 2);
  // In SVG la y cresce verso il basso. L'1 evita di dividere per zero senza spese.
  const max = Math.max(total, previousTotal, 1);
  const yOf = (cents: number) =>
    BASELINE - (cents / max) * (BASELINE - DOT_RADIUS);
  const toPath = (values: number[]) =>
    linePath(values.map((cents, i) => ({ x: xOf(i + 1), y: yOf(cents) })));

  // "oggi" sta sotto il pallino, senza uscire dai bordi. Se finisce
  // sopra la prima o l'ultima data, prende il suo posto.
  const todayLeft = Math.max(
    0,
    Math.min(width - LABEL_WIDTH, xOf(lastDay) - LABEL_WIDTH / 2),
  );
  const showFirst = !isCurrent || todayLeft >= LABEL_WIDTH;
  const showLast = !isCurrent || todayLeft <= width - LABEL_WIDTH * 2;
  const todayAlign = todayLeft === 0
    ? "left"
    : todayLeft === width - LABEL_WIDTH
      ? "right"
      : "center";

  const description =
    `Andamento della spesa: ${formatCents(total)} ${inMonth(month)}` +
    (isCurrent ? " fino a oggi" : "") +
    (hasPrevious
      ? `, ${formatCents(previousTotal)} in tutto ${inMonth(previousMonth)}`
      : "");

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessible={!isLoading}
      accessibilityRole="image"
      accessibilityLabel={description}
    >
      {/* Lo spazio resta occupato, così la lista non salta dopo la lettura. */}
      <View style={styles.plot}>
        {width > 0 && !isLoading && (
          <Svg width={width} height={HEIGHT}>
            <Line
              x1={0}
              x2={width}
              y1={BASELINE}
              y2={BASELINE}
              stroke={colors.border}
            />
            {hasPrevious && (
              <Path
                d={toPath(previousTotals)}
                fill="none"
                stroke={colors.chartPrevious}
                strokeWidth={2}
                strokeDasharray={DASH}
                strokeLinecap="round"
              />
            )}
            <Path
              d={toPath(totals)}
              fill="none"
              stroke={colors.accent}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle
              cx={xOf(lastDay)}
              cy={yOf(total)}
              r={DOT_RADIUS}
              fill={colors.accent}
            />
          </Svg>
        )}
      </View>

      <View style={styles.dates}>
        {width > 0 && (
          <>
            {showFirst && (
              <Text style={[styles.text, styles.first]}>
                {shortDate(1, month)}
              </Text>
            )}
            {isCurrent && (
              <Text
                style={[
                  styles.text,
                  styles.today,
                  { left: todayLeft, textAlign: todayAlign },
                ]}
              >
                oggi
              </Text>
            )}
            {showLast && (
              <Text style={[styles.text, styles.last]}>
                {shortDate(days, month)}
              </Text>
            )}
          </>
        )}
      </View>

      {hasPrevious && !isLoading && (
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <Svg width={18} height={4}>
              <Path
                d="M2,2L16,2"
                stroke={colors.accent}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.text}>{monthLabel(month, today)}</Text>
          </View>
          <View style={styles.legendItem}>
            <Svg width={18} height={4}>
              <Path
                d="M2,2L16,2"
                stroke={colors.chartPrevious}
                strokeWidth={2}
                strokeDasharray={DASH}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.text}>{monthLabel(previousMonth, today)}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  plot: {
    height: HEIGHT,
  },
  dates: {
    minHeight: 24,
    flexDirection: "row",
    alignItems: "center",
  },
  text: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  first: {
    position: "absolute",
    left: 0,
  },
  last: {
    position: "absolute",
    right: 0,
  },
  today: {
    position: "absolute",
    width: LABEL_WIDTH,
    color: colors.text,
  },
  legend: {
    flexDirection: "row",
    gap: 20,
    paddingTop: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});
