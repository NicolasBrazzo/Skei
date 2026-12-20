import { db } from "@/db/client";
import { seedCategories } from "@/db/seed";
import { colors, globalStyle } from "@/style/global";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { SplashScreen, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import migrations from "../../drizzle/migrations";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const { success, error } = useMigrations(db, migrations);

  useEffect(() => {
    if (!success) return;
    seedCategories();
    setReady(true);
  }, [success]);

  useEffect(() => {
    if (ready || error) SplashScreen.hide();
  }, [ready, error]);

  if (error) {
    return (
      <View style={globalStyle.main}>
        <Text style={{ color: colors.text }}>
          Errore del database: {error.message}
        </Text>
      </View>
    );
  }

  if (!ready) return null;

  return <Stack screenOptions={{ headerShown: false }} />;
}
