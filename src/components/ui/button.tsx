import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Animated, Easing, Platform } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { Button as ReusableButton } from "@/components/ui/button-base";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { brandColors } from "@/theme";
import {
  primaryButtonHoverShadow,
  primaryButtonShadow,
} from "@/theme/shadows";

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  withArrow?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
};

const HOVER_DURATION = 160;
const PRESS_IN_DURATION = 90;
const PRESS_OUT_SPEED = 24;
const PRESSED_SCALE = 0.97;
const HOVER_OVERLAY_OPACITY = 0.06;
const PRESS_OVERLAY_OPACITY = 0.12;

/**
 * Primary Attendly action backed by the React Native Reusables button.
 *
 * Interaction depth comes from a tinted overlay rather than opacity-based
 * background colors: the brand color stays true, hover deepens the tint and
 * raises the glow, and press compresses the button (see the motion rules in
 * docs/UI-UX-DESIGN.md).
 */
export function Button({
  label,
  onPress,
  loading = false,
  withArrow = true,
  disabled,
  accessibilityHint,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  // Stable Animated values created once; they are driven outside of render.
  const [hover] = useState(() => new Animated.Value(0));
  const [press] = useState(() => new Animated.Value(0));
  const [isHovered, setIsHovered] = useState(false);

  // A button that becomes disabled mid-interaction must not stay lifted.
  useEffect(() => {
    if (!isDisabled) return;
    hover.stopAnimation();
    press.stopAnimation();
    hover.setValue(0);
    press.setValue(0);
  }, [hover, isDisabled, press]);

  const handleHoverIn = () => {
    if (isDisabled) return;
    setIsHovered(true);
    Animated.timing(hover, {
      toValue: 1,
      duration: HOVER_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const handleHoverOut = () => {
    setIsHovered(false);
    Animated.timing(hover, {
      toValue: 0,
      duration: HOVER_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const handlePressIn = () => {
    if (isDisabled) return;
    Animated.timing(press, {
      toValue: 1,
      duration: PRESS_IN_DURATION,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(press, {
      toValue: 0,
      useNativeDriver: true,
      speed: PRESS_OUT_SPEED,
      bounciness: 0,
    }).start();
  };

  const motion = useMemo(
    () => ({
      container: {
        transform: [
          {
            scale: press.interpolate({
              inputRange: [0, 1],
              outputRange: [1, PRESSED_SCALE],
            }),
          },
        ],
      },
      overlay: {
        opacity: Animated.add(
          hover.interpolate({
            inputRange: [0, 1],
            outputRange: [0, HOVER_OVERLAY_OPACITY],
          }),
          press.interpolate({
            inputRange: [0, 1],
            outputRange: [0, PRESS_OVERLAY_OPACITY],
          }),
        ),
      },
      arrow: {
        transform: [
          {
            translateX: hover.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 3],
            }),
          },
        ],
      },
    }),
    [hover, press],
  );

  return (
    <Animated.View style={motion.container}>
      <ReusableButton
        className={cn(
          "h-auto min-h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 sm:h-auto",
          // The base variant fades the brand color on hover/press. Keep it flat
          // and let the animated overlay below create the interaction depth.
          "hover:bg-primary active:bg-primary",
          Platform.select({
            web: "cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          }),
          // Stay visually present while busy; dimming is reserved for disabled.
          loading && "opacity-90",
        )}
        style={[
          primaryButtonShadow,
          isHovered && !isDisabled && primaryButtonHoverShadow,
        ]}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: Boolean(isDisabled), busy: loading }}
        disabled={isDisabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        android_ripple={{ color: "rgba(255, 255, 255, 0.18)", borderless: false }}
      >
        <Animated.View
          pointerEvents="none"
          className="absolute inset-0 rounded-2xl bg-black"
          style={motion.overlay}
        />
        <Text
          className={cn(
            "text-input font-bold tracking-[-0.2px] text-on-primary",
            Platform.select({ web: "select-none" }),
          )}
        >
          {label}
        </Text>
        {loading ? (
          <ActivityIndicator size="small" color={brandColors.onPrimary} />
        ) : withArrow ? (
          <Animated.View style={motion.arrow}>
            <AppIcon name="arrow-right" size={20} color={brandColors.onPrimary} />
          </Animated.View>
        ) : null}
      </ReusableButton>
    </Animated.View>
  );
}
