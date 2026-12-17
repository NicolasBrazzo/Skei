import { StyleSheet } from "react-native";

export const colors = {
  background: "#0B0B0C",
  border: "#2A2A2D",
  textMuted: "#8A8A90",
  text: "#F4F4F2",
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
