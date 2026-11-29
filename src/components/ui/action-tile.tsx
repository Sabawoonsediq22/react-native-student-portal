import { Pressable, Text, View } from "react-native";
import { AppIcon, type IconName } from "@/components/ui/app-icon";
import { brandColors } from "@/theme";

type ActionTileProps = {
  label: string;
  caption: string;
  icon: IconName;
  onPress: () => void;
};

/** Home quick action: compact icon chip beside two short lines of copy. */
export function ActionTile({ label, caption, icon, onPress }: ActionTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={`Open ${label.toLowerCase()}`}
      onPress={onPress}
      android_ripple={{ color: brandColors.primarySoft, borderless: false }}
      className="min-h-[64px] flex-1 flex-row items-center gap-2 rounded-2xl border border-border bg-card px-2.5 py-2.5"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <View className="h-8 w-8 items-center justify-center rounded-full bg-primary-soft">
        <AppIcon name={icon} size={16} />
      </View>
      <View className="flex-1">
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.9}
          className="text-[12px] font-bold text-foreground"
        >
          {label}
        </Text>
        <Text
          numberOfLines={1}
          className="mt-0.5 text-[10px] leading-[13px] text-muted-foreground"
        >
          {caption}
        </Text>
      </View>
    </Pressable>
  );
}
