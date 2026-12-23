import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/style/global";

// Al primo avvio, al posto della lista vuota: spiega come registrare una spesa.
export const FirstExpenseInvite = () => {
  return (
    <View style={styles.invite}>
      <Text style={styles.title}>Registra la tua prima spesa</Text>
      <Text style={styles.body}>
        Tieni premuto il cerchio in basso, scorri verso la categoria e
        rilascia.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  invite: {
    paddingVertical: 16,
    gap: 4,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.medium,
  },
  body: {
    color: colors.textMuted,
    fontSize: 16,
    fontFamily: fonts.regular,
    lineHeight: 22,
  },
});
