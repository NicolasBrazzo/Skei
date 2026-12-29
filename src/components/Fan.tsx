import { StyleSheet, Text, View } from "react-native";
import Animated, { css } from "react-native-reanimated";

import { CategoryIcon } from "@/components/CategoryIcon";
import type { ActiveCategory } from "@/db/categories";
import { colors, fonts } from "@/style/global";
import { FAN_RADIUS, fanAngle, fanPosition } from "@/utils/fan";

const SIZE = 56;
const SELECTED_SCALE = 1.2;
const DOME_RADIUS = 265;
const LINE_WIDTH = 3;
const LABEL_WIDTH = 80;

type Props = {
  categories: ActiveCategory[];
  selectedIndex: number | null;
};

// Cupola, linea e categorie. Tutto è posizionato rispetto al centro del blob,
// che è l'origine della vista che lo contiene. Chi viene dopo sta sopra.
export const Fan = ({ categories, selectedIndex }: Props) => (
  <>
    <View style={styles.dome} />

    {selectedIndex !== null && (
      // Il segno meno: in fan.ts gli angoli crescono in senso antiorario, qui in senso orario.
      <View
        style={[
          styles.line,
          { transform: [{ rotate: `${-fanAngle(selectedIndex)}deg` }] },
        ]}
      />
    )}

    {categories.map((category, index) => {
      const { x, y } = fanPosition(index);
      const isSelected = index === selectedIndex;
      return (
        <View
          key={category.id}
          style={[styles.item, { left: x - SIZE / 2, top: -y - SIZE / 2 }]}
        >
          <Animated.View style={[animated.circle, isSelected && styles.selected]}>
            <CategoryIcon
              name={category.icon}
              size={24}
              color={isSelected ? colors.onAccent : colors.text}
            />
          </Animated.View>
          {/* Sotto la categoria scelta passa la linea: lì il nome non si leggerebbe. */}
          {!isSelected && (
            <Text style={styles.label} numberOfLines={1}>
              {category.name}
            </Text>
          )}
        </View>
      );
    })}
  </>
);

const styles = StyleSheet.create({
  // Un cerchio intero: la metà sotto e i lati escono dallo schermo.
  dome: {
    position: "absolute",
    left: -DOME_RADIUS,
    top: -DOME_RADIUS,
    width: DOME_RADIUS * 2,
    height: DOME_RADIUS * 2,
    borderRadius: DOME_RADIUS,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  line: {
    position: "absolute",
    left: 0,
    top: -LINE_WIDTH / 2,
    width: FAN_RADIUS,
    height: LINE_WIDTH,
    backgroundColor: colors.accent,
    transformOrigin: "left center", // ruota attorno al centro del blob
  },
  item: {
    position: "absolute",
    width: SIZE,
    height: SIZE,
  },
  selected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
    transform: [{ scale: SELECTED_SCALE }],
  },
  label: {
    position: "absolute",
    top: SIZE + 6,
    left: (SIZE - LABEL_WIDTH) / 2,
    width: LABEL_WIDTH,
    textAlign: "center",
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
});

// StyleSheet.create non conosce le proprietà transition: servono i tipi di Reanimated.
const animated = css.create({
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    // Un filo più chiaro della cupola, che è già surface.
    backgroundColor: colors.divider,
    borderWidth: 1,
    borderColor: colors.border,
    transform: [{ scale: 1 }],
    // Transizione di Reanimated: come in CSS, anima da sola il cambio di stile.
    transitionProperty: "transform",
    transitionDuration: 100,
  },
});
