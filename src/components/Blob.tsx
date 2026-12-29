import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { Fan } from "@/components/Fan";
import { useActiveCategories } from "@/hooks/useActiveCategories";
import { colors } from "@/style/global";
import { DEAD_ZONE, fanIndexAt } from "@/utils/fan";

const RADIUS = 100;

type Props = {
  // Senza categoria quando si apre con VoiceOver, che non può fare il gesto.
  onSelect: (categoryId?: string) => void;
};

// Tenendolo premuto apre il ventaglio; rilasciando verso una categoria la sceglie.
export const Blob = ({ onSelect }: Props) => {
  const { fanCategories } = useActiveCategories();

  // La scelta sta in due posti: lo shared value serve al gesto, sul thread UI,
  // per accorgersi dei cambi; lo stato serve a React per colorare l'icona.
  const selected = useSharedValue<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const scale = useSharedValue(1);
  const open = useSharedValue(0); // 0 chiuso, 1 aperto

  // Queste due girano sul thread JS: il gesto le chiama con scheduleOnRN.
  const changeSelection = (index: number | null) => {
    setSelectedIndex(index);
    // Se la vibrazione non è disponibile il gesto funziona lo stesso.
    if (index !== null) Haptics.selectionAsync().catch(() => {});
  };

  const confirmSelection = (index: number) => {
    const category = fanCategories[index];
    if (category) onSelect(category.id);
  };

  const pan = usePanGesture({
    activateAfterLongPress: 150,
    onActivate: () => {
      scale.set(withSpring(1.15));
      open.set(withTiming(1, { duration: 120 }));
    },
    onUpdate: (event) => {
      // Il centro è a metà del lato piatto del blob; sullo schermo y cresce verso il basso.
      const index = fanIndexAt(
        event.x - DEAD_ZONE,
        DEAD_ZONE - event.y,
        fanCategories.length,
      );
      if (index === selected.get()) return;
      selected.set(index);
      scheduleOnRN(changeSelection, index);
    },
    onDeactivate: (event) => {
      const index = selected.get();
      // canceled: il gesto è stato interrotto, per esempio da una chiamata.
      if (index !== null && !event.canceled) {
        scheduleOnRN(confirmSelection, index);
      }
      scale.set(withSpring(1));
      open.set(withTiming(0, { duration: 120 }));
      selected.set(null);
      scheduleOnRN(changeSelection, null);
    },
  });

  const blobStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const fanStyle = useAnimatedStyle(() => ({
    opacity: open.get(),
    transform: [{ scale: 0.8 + 0.2 * open.get() }],
  }));

  return (
    <GestureDetector gesture={pan}>
      {/* Questa vista resta ferma: se si ingrandisse, falserebbe event.x ed event.y. */}
      <View
        style={styles.touchArea}
        accessible
        accessibilityRole="button"
        accessibilityLabel="Aggiungi spesa"
        onAccessibilityTap={() => onSelect()}
      >
        <Animated.View style={[styles.fan, fanStyle]} pointerEvents="none">
          <Fan categories={fanCategories} selectedIndex={selectedIndex} />
        </Animated.View>
        {/* Dopo il ventaglio, così sta sopra la cupola. */}
        <Animated.View style={[styles.blob, blobStyle]} />
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  touchArea: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-end",
    width: DEAD_ZONE * 2,
    height: DEAD_ZONE,
  },
  blob: {
    width: RADIUS * 2,
    height: RADIUS,
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
    backgroundColor: colors.accent,
    transformOrigin: "bottom", // cresce restando appoggiato al bordo
  },
  // Senza dimensioni, sul centro del blob: le icone si posizionano da qui.
  fan: {
    position: "absolute",
    left: DEAD_ZONE,
    top: DEAD_ZONE,
  },
});
