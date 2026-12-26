import { useDatabase } from "@/hooks/useDatabase";
import { ToastProvider } from "@/hooks/useToast";
import { colors, globalStyle } from "@/style/global";
import { SpaceGrotesk_400Regular } from "@expo-google-fonts/space-grotesk/400Regular";
import { SpaceGrotesk_500Medium } from "@expo-google-fonts/space-grotesk/500Medium";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { ready, error } = useDatabase();
  // Le chiavi diventano i nomi da usare in fontFamily (vedi fonts in global.ts).
  const [fontsLoaded, fontError] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });

  // Se il font non si carica si prosegue col font di sistema: meglio
  // un'app con il font sbagliato che un'app bloccata sullo splash.
  const fontsDone = fontsLoaded || fontError !== null;

  useEffect(() => {
    if ((ready && fontsDone) || error) SplashScreen.hide();
  }, [ready, fontsDone, error]);

  if (error) {
    return (
      <View style={globalStyle.main}>
        <Text style={{ color: colors.text }}>
          Errore del database: {error.message}
        </Text>
      </View>
    );
  }

  if (!ready || !fontsDone) return null;

  return (
    // Gesture Handler riconosce i gesti solo dentro questa vista.
    <GestureHandlerRootView style={styles.root}>
      <ToastProvider>
        <Stack screenOptions={{ headerShown: false }}>
          {/* Su iOS "modal" è un foglio che sale dal basso e si chiude trascinandolo giù. */}
          <Stack.Screen name="keypad" options={{ presentation: "modal" }} />
        </Stack>
      </ToastProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
