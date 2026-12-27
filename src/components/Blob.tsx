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
import { fanIndexAt } from "@/utils/fan";

const RADIUS = 72;

export const Blob = () => {
  const { fanCategories } = useActiveCategories();

  // La scelta sta in due posti: lo shared value serve al gesto, sul thread UI,
  // per accorgersi dei cambi; lo stato serve a React per colorare l'icona.
  const selected = useSharedValue<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const scale = useSharedValue(1);
  const open = useSharedValue(0); // 0 chiuso, 1 aperto

  const pan = usePanGesture({
    activateAfterLongPress: 150,
    onActivate: () => {
      scale.set(withSpring(1.15));
      open.set(withTiming(1, { duration: 120 }));
    },
    onUpdate: (event) => {
      // Il centro è a metà del lato piatto del blob; sullo schermo y cresce verso il basso.
      const index = fanIndexAt(
        event.x - RADIUS,
        RADIUS - event.y,
        fanCategories.length,
      );
      if (index === selected.get()) return;
      selected.set(index);
      scheduleOnRN(setSelectedIndex, index);
    },
    onDeactivate: () => {
      scale.set(withSpring(1));
      open.set(withTiming(0, { duration: 120 }));
      selected.set(null);
      scheduleOnRN(setSelectedIndex, null);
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
      <View style={styles.touchArea}>
        <Animated.View style={[styles.blob, blobStyle]} />
        <Animated.View style={[styles.fan, fanStyle]} pointerEvents="none">
          <Fan categories={fanCategories} selectedIndex={selectedIndex} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  touchArea: {
    alignSelf: "center",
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
    left: RADIUS,
    top: RADIUS,
  },
});
