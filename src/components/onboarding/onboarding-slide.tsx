import { Animated, Image, Text, View } from "react-native";
import type {
  OnboardingHighlight,
  OnboardingPage,
} from "@/constants/onboarding";
import { onboardingText } from "@/constants/onboarding";
import { floatingShadow } from "@/theme/shadows";

type OnboardingSlideProps = {
  page: OnboardingPage;
  index: number;
  width: number;
  /** Measured height of the pager so every slide fills it consistently. */
  height: number;
  compact: boolean;
  /** Shared horizontal scroll position used for the parallax effect. */
  scrollX: Animated.Value;
};

/**
 * A single onboarding page: illustration stage on top, benefit copy below.
 * Neighbouring pages subtly scale and fade for a depth effect while swiping.
 */
export function OnboardingSlide({
  page,
  index,
  width,
  height,
  compact,
  scrollX,
}: OnboardingSlideProps) {
  const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

  const heroScale = scrollX.interpolate({
    inputRange,
    outputRange: [0.9, 1, 0.9],
    extrapolate: "clamp",
  });
  const copyOpacity = scrollX.interpolate({
    inputRange,
    outputRange: [0, 1, 0],
    extrapolate: "clamp",
  });
  const copyTranslateY = scrollX.interpolate({
    inputRange,
    outputRange: [20, 0, 20],
    extrapolate: "clamp",
  });

  const heroSize = Math.min(
    width - 88,
    width >= 600 ? 360 : compact ? 236 : 300,
  );

  return (
    <View
      style={{ width, height: height > 0 ? height : undefined }}
      className="flex-1 px-6"
    >
      <View className="w-full max-w-[480px] flex-1 self-center">
        <View className="flex-1 items-center justify-center">
          <Animated.View
            style={{
              width: heroSize,
              height: heroSize,
              transform: [{ scale: heroScale }],
            }}
          >
            {/* Soft brand aura behind the student illustration */}
            <View className="absolute left-[7%] top-[7%] h-[86%] w-[86%] rounded-full bg-primary-soft" />
            <View className="absolute h-full w-full rounded-full border border-primary-muted opacity-60" />

            <Image
              source={page.image}
              style={{ width: heroSize, height: heroSize }}
              resizeMode="contain"
              accessibilityLabel={onboardingText.illustrationAccessibilityLabel(
                page.title,
              )}
            />

            <HighlightChip
              highlight={page.highlights[0]}
              positionClassName="left-0 top-4"
              rotate="-6deg"
            />
            <HighlightChip
              highlight={page.highlights[1]}
              positionClassName="bottom-6 right-0"
              rotate="4deg"
            />
          </Animated.View>
        </View>

        <Animated.View
          style={{
            opacity: copyOpacity,
            transform: [{ translateY: copyTranslateY }],
          }}
        >
          <View className="pb-3">
            {/* Small brand rule keeps the kicker readable and on-brand. */}
            <View className="flex-row items-center gap-2">
              <View className="h-1 w-6 rounded-full bg-primary" />
              <Text className="text-[12px] font-bold uppercase tracking-[1.4px] text-foreground">
                {page.kicker}
              </Text>
            </View>
            <Text className="mt-2 text-[29px] font-extrabold leading-[35px] tracking-[-0.9px] text-foreground">
              {page.title}
            </Text>
            <Text className="mt-3 text-[15px] leading-[23px] text-muted-foreground">
              {page.description}
            </Text>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

type HighlightChipProps = {
  highlight: OnboardingHighlight;
  positionClassName: string;
  rotate: string;
};

/** Floating white pill that hints at a feature inside the illustration. */
function HighlightChip({
  highlight,
  positionClassName,
  rotate,
}: HighlightChipProps) {
  return (
    <View
      className={`absolute ${positionClassName} flex-row items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2`}
      style={[floatingShadow, { transform: [{ rotate }] }]}
    >
      <View className={`h-2 w-2 rounded-full ${highlight.dotClassName}`} />
      <Text className="text-[12px] font-semibold text-foreground">
        {highlight.label}
      </Text>
    </View>
  );
}
