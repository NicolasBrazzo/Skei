import { colors } from "@/style/global";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
  title: string;
};

export const Button = ({ title }: Props) => {
  return (
    <Pressable style={styles.button}>
      <Text style={styles.textButton}>{title}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.text,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  textButton: {
    color: colors.border,
    fontSize: 20,
    fontWeight: "bold",
  },
});
