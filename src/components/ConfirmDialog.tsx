import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { colors, fonts } from "@/style/global";

type Props = {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// Chiede conferma prima di un'operazione, al centro della schermata. Non scade da
// solo: aspetta una risposta. Va messo per ultimo nella schermata, così sta sopra a tutto.
export const ConfirmDialog = ({ message, onConfirm, onCancel }: Props) => {
  return (
    <Animated.View
      style={styles.overlay}
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(150)}
      accessibilityViewIsModal
    >
      {/* Oscura ciò che sta dietro e ne blocca i tocchi. Toccarlo vale "Annulla". */}
      <Pressable
        style={styles.backdrop}
        onPress={onCancel}
        accessibilityRole="button"
        accessibilityLabel="Annulla"
      />

      <View style={styles.box}>
        <Text style={styles.message}>{message}</Text>
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.cancel,
              pressed && styles.pressed,
            ]}
            onPress={onCancel}
            accessibilityRole="button"
          >
            <Text style={styles.cancelText}>Annulla</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.confirm,
              pressed && styles.pressed,
            ]}
            onPress={onConfirm}
            accessibilityRole="button"
          >
            <Text style={styles.confirmText}>Conferma</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    opacity: 0.8,
  },
  box: {
    gap: 28,
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 20,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  message: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 28,
    textAlign: "center",
    fontFamily: fonts.medium,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cancel: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  confirm: {
    backgroundColor: colors.accent,
  },
  pressed: {
    opacity: 0.6,
  },
  cancelText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.medium,
  },
  confirmText: {
    color: colors.onAccent,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
});
