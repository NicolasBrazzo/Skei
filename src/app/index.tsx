import { Button } from "@/components/Button";
import { globalStyle } from "@/style/global";
import { StyleSheet, Text, View } from "react-native";

export default function Index() {
  return (
    <View style={globalStyle.main}>
      <Text style={globalStyle.bigTitle}>Skei</Text>
      <Button title={"Inizia"} />
    </View>
  );
}

const styles = StyleSheet.create({});
