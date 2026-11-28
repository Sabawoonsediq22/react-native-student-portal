import { Ionicons } from "@expo/vector-icons";
import { brandColors } from "@/theme";

export type IconName = keyof typeof Ionicons.glyphMap;

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

/** Central Ionicons wrapper so screens never scatter icon names. */
export function AppIcon({
  name,
  size = 20,
  color = brandColors.primary,
}: AppIconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}
