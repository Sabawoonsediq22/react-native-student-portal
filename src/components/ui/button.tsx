import { useMemo } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  Text,
  type PressableProps,
} from "react-native";
import { ArrowIcon } from "@/components/ui/arrow-icon";
import { brandColors } from "@/theme";
import { primaryButtonShadow } from "@/theme/shadows";

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  /** Shows a trailing arrow to keep the primary action inviting. */
  withArrow?: boolean;
} & Pick<PressableProps, "disabled" | "accessibilityHint">;

/**
 * Primary action for the onboarding flow. Animates its scale on press and
 * exposes a proper busy/disabled state to assistive tech.
 */
export function Button({
  label,
  onPress,
  loading = false,
  withArrow = true,
  disabled,
  accessibilityHint,
}: ButtonProps) {
  const scale = useMemo(() => new Animated.Value(1), []);
  const isDisabled = disabled || loading;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        disabled={isDisabled}
        onPress={onPress}
        onPressIn={() => animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        className="min-h-[56px] flex-row items-center justify-center gap-2 rounded-2xl bg-primary px-6"
        style={primaryButtonShadow}
      >
        {loading ? (
          <ActivityIndicator size="small" color={brandColors.onPrimary} />
        ) : null}
        <Text className="text-[16px] font-bold tracking-[-0.2px] text-on-primary">
          {label}
        </Text>
        {withArrow && !loading ? <ArrowIcon /> : null}
      </Pressable>
    </Animated.View>
  );
}
