import { Pressable, Text, View } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onPress?: () => void;
};

export function SectionHeader({
  title,
  actionLabel,
  onPress,
}: SectionHeaderProps) {
  return (
    <View className="mb-2 flex-row items-center justify-between gap-3">
      <Text className="flex-1 text-subtitle text-foreground">{title}</Text>
      {actionLabel && onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={8}
          onPress={onPress}
          className="flex-row items-center gap-0.5"
        >
          <Text className="text-[12px] font-bold text-primary">
            {actionLabel}
          </Text>
          <AppIcon name="chevron-right" size={14} />
        </Pressable>
      ) : null}
    </View>
  );
}
