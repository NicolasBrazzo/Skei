import { StyleSheet } from "react-native";

export const colors = {
  background: "#0B0B0C",
  surface: "#161618",
  border: "#2A2A2D",
  divider: "#1D1D20",
  text: "#F4F4F2",
  textMuted: "#9A9AA0",
  accent: "#C8FF2E",
  onAccent: "#0B0B0C",
};

export const globalStyle = StyleSheet.create({
  main: {
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  bigTitle: {
    fontSize: 85,
    color: colors.accent,
    fontWeight: "bold",
  },
});
