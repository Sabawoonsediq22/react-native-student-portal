import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import {
  Card as ReusableCard,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card-base";
import { brandColors } from "@/theme";
import { cn } from "@/lib/utils";

export { CardContent, CardDescription, CardFooter, CardHeader, CardTitle };

type CardProps = {
  children: ReactNode;
  className?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

/** Attendly surface built on the React Native Reusables card primitive. */
export function Card({
  children,
  className,
  onPress,
  accessibilityLabel,
  accessibilityHint,
}: CardProps) {
  const innerClassName = cn("p-4", className);
  const content = onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      android_ripple={{ color: brandColors.primarySoft }}
      onPress={onPress}
      className={innerClassName}
    >
      {children}
    </Pressable>
  ) : (
    <View className={innerClassName}>{children}</View>
  );

  return (
    <ReusableCard
      className={cn(
        "overflow-hidden rounded-2xl border-border bg-card p-0 shadow-none",
      )}
    >
      {content}
    </ReusableCard>
  );
}
