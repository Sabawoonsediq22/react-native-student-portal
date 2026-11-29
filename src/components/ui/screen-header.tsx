import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";

type ScreenHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Optional trailing control, e.g. the notification bell. */
  action?: ReactNode;
  children?: ReactNode;
};

export function ScreenHeader({
  eyebrow,
  title,
  description,
  action,
  children,
}: ScreenHeaderProps) {
  return (
    <View className="mb-5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          {eyebrow ? (
            <Text className="text-[10px] font-bold uppercase tracking-[1.2px] text-primary">
              {eyebrow}
            </Text>
          ) : null}
          <Text className="mt-1 text-[28px] font-extrabold leading-[34px] tracking-[-0.8px] text-foreground">
            {title}
          </Text>
          {description ? (
            <Text className="mt-1 text-[13px] leading-[20px] text-muted-foreground">
              {description}
            </Text>
          ) : null}
        </View>
        {action ? <View>{action}</View> : null}
      </View>
      {children}
    </View>
  );
}

type DetailHeaderProps = {
  title: string;
  onBack: () => void;
};

export function DetailHeader({ title, onBack }: DetailHeaderProps) {
  return (
    <View className="mb-5 flex-row items-center gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={10}
        onPress={onBack}
        className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card"
      >
        <AppIcon name="back" size={20} />
      </Pressable>
      <Text className="text-[18px] font-bold text-foreground">{title}</Text>
    </View>
  );
}
