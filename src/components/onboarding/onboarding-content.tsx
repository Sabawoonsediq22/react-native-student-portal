import { Image, Text, View, useWindowDimensions } from "react-native";
import type {
  OnboardingHighlight,
  OnboardingPage,
} from "@/constants/onboarding";
import { onboardingText } from "@/constants/onboarding";
import { floatingShadow } from "@/theme/shadows";

type OnboardingContentProps = {
  page: OnboardingPage;
  compact: boolean;
};

/**
 * The welcome screen's illustration and benefit copy. Highlight chips
 * surface the three core areas: attendance, exams and fees.
 */
export function OnboardingContent({ page, compact }: OnboardingContentProps) {
  const { width } = useWindowDimensions();
  const heroSize = Math.min(
    width - 88,
    width >= 600 ? 360 : compact ? 236 : 300,
  );
  const [firstHighlight, secondHighlight, thirdHighlight] = page.highlights;

  return (
    <View className="w-full max-w-[480px] flex-1 self-center px-6">
      <View className="flex-1 items-center justify-center">
        <View style={{ width: heroSize, height: heroSize }}>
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
            highlight={firstHighlight}
            positionClassName="left-0 top-4"
            rotate="-6deg"
          />
          <HighlightChip
            highlight={secondHighlight}
            positionClassName="right-0 top-1/3"
            rotate="4deg"
          />
          <HighlightChip
            highlight={thirdHighlight}
            positionClassName="bottom-6 left-0"
            rotate="-3deg"
          />
        </View>
      </View>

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
