import { Text, View } from "react-native";

export default function Home() {
  return (
    <View>
      <View>
        <Text>Skei</Text>
        <Text>Dicembre</Text>
      </View>

      <View>
        <Text>Speso a dicembre</Text>
        <Text>1000,99 €</Text>
        <Text>12% in più di novembre</Text>
      </View>

      {/* Grafico */}

      <View>
        <View>
          <Text>Oggi</Text>
          {/* Map di oggi */}
        </View>
        <View>
          <Text>Oggi</Text>
          {/* Map di oggi */}
        </View>
      </View>
    </View>
  );
}
