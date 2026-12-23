// Un import per icona: quello generale caricherebbe tutte le icone di Lucide.
import Car from "lucide-react-native/icons/car";
import Ellipsis from "lucide-react-native/icons/ellipsis";
import Gamepad2 from "lucide-react-native/icons/gamepad-2";
import House from "lucide-react-native/icons/house";
import ShoppingCart from "lucide-react-native/icons/shopping-cart";
import Utensils from "lucide-react-native/icons/utensils";

import { colors } from "@/style/global";

// Dal nome salvato nel database (categories.icon) al componente.
const ICONS: Record<string, typeof Ellipsis> = {
  car: Car,
  ellipsis: Ellipsis,
  "gamepad-2": Gamepad2,
  house: House,
  "shopping-cart": ShoppingCart,
  utensils: Utensils,
};

type Props = {
  name: string;
  size?: number;
  color?: string;
};

export const CategoryIcon = ({
  name,
  size = 20,
  color = colors.text,
}: Props) => {
  const Icon = ICONS[name] ?? Ellipsis;
  return <Icon size={size} color={color} />;
};
