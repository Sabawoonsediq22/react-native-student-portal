import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { brandColors } from "@/theme";

const CARD_BASE = "rounded-2xl border border-border bg-card p-4";

type CardProps = {
  children: ReactNode;
  className?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

/** Flat surface with an optional pressable variant for tappable tiles. */
export function Card({
  children,
  className,
  onPress,
  accessibilityLabel,
  accessibilityHint,
}: CardProps) {
  const resolvedClassName = className
    ? `${CARD_BASE} ${className}`
    : CARD_BASE;

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        android_ripple={{ color: brandColors.primarySoft }}
        onPress={onPress}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        className={resolvedClassName}
      >
        {children}
      </Pressable>
    );
  }

  return <View className={resolvedClassName}>{children}</View>;
}
