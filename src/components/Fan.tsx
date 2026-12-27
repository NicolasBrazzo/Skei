import { StyleSheet, View } from "react-native";

import { CategoryIcon } from "@/components/CategoryIcon";
import type { ActiveCategory } from "@/db/categories";
import { colors } from "@/style/global";
import { fanPosition } from "@/utils/fan";

const SIZE = 48;

type Props = {
  categories: ActiveCategory[];
  selectedIndex: number | null;
};

export const Fan = ({ categories, selectedIndex }: Props) =>
  categories.map((category, index) => {
    const { x, y } = fanPosition(index);
    const isSelected = index === selectedIndex;
    return (
      <View
        key={category.id}
        style={[
          styles.item,
          { left: x - SIZE / 2, top: -y - SIZE / 2 },
          isSelected && styles.selected,
        ]}
      >
        <CategoryIcon
          name={category.icon}
          color={isSelected ? colors.onAccent : colors.text}
        />
      </View>
    );
  });

const styles = StyleSheet.create({
  item: {
    position: "absolute",
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
});
