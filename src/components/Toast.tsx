import { useEffect } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";

import { useToast } from "@/hooks/useToast";
import { colors, fonts } from "@/style/global";

const DURATION_MS = 5000;

// Il messaggio con "Annulla" che compare per qualche secondo in fondo alla home.
export const Toast = () => {
  const { toast, hideToast } = useToast();

  // Un toast nuovo cancella il timer del precedente e ne fa partire un altro.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hideToast, DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, hideToast]);

  if (!toast) return null;

  return (
    // Con exiting Reanimated tiene la vista a schermo finché l'animazione non è finita.
    <Animated.View
      key={toast.id}
      style={styles.toast}
      entering={FadeInDown}
      exiting={FadeOutDown}
    >
      <Text style={styles.message}>{toast.message}</Text>
      <Pressable
        style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
        onPress={() => {
          toast.onUndo();
          hideToast();
        }}
        accessibilityRole="button"
      >
        <Text style={styles.undoText}>Annulla</Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  // Sopra la lista, senza spostarla.
  toast: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  message: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 16,
    fontFamily: fonts.regular,
  },
  undo: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  pressed: {
    opacity: 0.6,
  },
  undoText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
});
