import { Pressable, Text, View } from "react-native";
import { AppIcon, type IconName } from "@/components/ui/app-icon";
import { brandColors } from "@/theme";

type ActionTileProps = {
  label: string;
  caption: string;
  icon: IconName;
  onPress: () => void;
};

/** Home quick action: icon chip plus two short lines of copy. */
export function ActionTile({ label, caption, icon, onPress }: ActionTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={`Open ${label.toLowerCase()}`}
      onPress={onPress}
      android_ripple={{ color: brandColors.primarySoft, borderless: false }}
      className="min-h-[92px] flex-1 rounded-2xl border border-border bg-card p-3"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-soft">
        <AppIcon name={icon} size={19} />
      </View>
      <Text className="mt-2 text-[13px] font-bold text-foreground">{label}</Text>
      <Text className="mt-0.5 text-[11px] leading-[15px] text-muted-foreground">
        {caption}
      </Text>
    </Pressable>
  );
}
