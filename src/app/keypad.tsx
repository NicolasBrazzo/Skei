import { X } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export default function KeyPad() {
  return (
    <View>
      {/* Header */}
      <View>
        <View>
          <X />
        </View>
        <View>
          <Text>Cibo</Text>
        </View>
      </View>
      {/* Numero */}
      <View>
        <Text>1, 20€</Text>
        <Text>Oggi, 14:10</Text>
      </View>
      {/* Tastierino */}
      <View>
        <View>
          <Pressable>
            <Text>1</Text>
          </Pressable>
          <Pressable>
            <Text>2</Text>
          </Pressable>
          <Pressable>
            <Text>3</Text>
          </Pressable>
          <Pressable>
            <Text>4</Text>
          </Pressable>
          <Pressable>
            <Text>5</Text>
          </Pressable>
          <Pressable>
            <Text>6</Text>
          </Pressable>
          <Pressable>
            <Text>7</Text>
          </Pressable>
          <Pressable>
            <Text>8</Text>
          </Pressable>
          <Pressable>
            <Text>9</Text>
          </Pressable>
          <Pressable>
            <Text>00</Text>
          </Pressable>
          <Pressable>
            <Text>0</Text>
          </Pressable>
          <Pressable>
            <Text>X</Text>
          </Pressable>
        </View>

        <Pressable>
          <Text>Salva</Text>
        </Pressable>
      </View>
    </View>
  );
}
