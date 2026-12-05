import { useMemo } from "react";
import { ActivityIndicator, Animated } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { Button as ReusableButton } from "@/components/ui/button-base";
import { Text } from "@/components/ui/text";
import { brandColors } from "@/theme";
import { primaryButtonShadow } from "@/theme/shadows";

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  withArrow?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
};

/** Primary Attendly action backed by the React Native Reusables button. */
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
      <ReusableButton
        className="h-auto min-h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 sm:h-auto"
        style={primaryButtonShadow}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: Boolean(isDisabled), busy: loading }}
        disabled={isDisabled}
        onPress={onPress}
        onPressIn={() => animateTo(0.97)}
        onPressOut={() => animateTo(1)}
      >
        {loading ? (
          <ActivityIndicator size="small" color={brandColors.onPrimary} />
        ) : null}
        <Text className="text-input font-bold tracking-[-0.2px] text-on-primary">
          {label}
        </Text>
        {withArrow && !loading ? (
          <AppIcon name="arrow-right" size={20} color={brandColors.onPrimary} />
        ) : null}
      </ReusableButton>
    </Animated.View>
  );
}
