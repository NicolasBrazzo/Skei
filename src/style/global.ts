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
  chartPrevious: "#6E6E75",
};

// Ogni peso è un file a sé, con un nome proprio: si sceglie con fontFamily,
// non con fontWeight. I nomi sono le chiavi passate a useFonts in _layout.tsx.
export const fonts = {
  regular: "SpaceGrotesk_400Regular",
  medium: "SpaceGrotesk_500Medium",
  bold: "SpaceGrotesk_700Bold",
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
    fontFamily: fonts.bold,
  },
});
