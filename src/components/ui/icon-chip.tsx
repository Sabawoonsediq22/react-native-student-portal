import { View } from "react-native";
import { AppIcon, type IconName } from "@/components/ui/app-icon";
import { brandColors } from "@/theme";

type IconChipProps = {
  name: IconName;
  size?: number;
  color?: string;
  chipSize?: number;
};

/** Rounded tinted container for a semantic Ionicons glyph. */
export function IconChip({
  name,
  size = 20,
  color = brandColors.primary,
  chipSize = 40,
}: IconChipProps) {
  return (
    <View
      style={{ width: chipSize, height: chipSize, borderRadius: chipSize / 2 }}
      className="items-center justify-center bg-primary-soft"
    >
      <AppIcon name={name} size={size} color={color} />
    </View>
  );
}
