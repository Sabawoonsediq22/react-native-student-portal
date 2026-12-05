import { Image, Pressable, Text, View } from "react-native";
import { images } from "@/constants/images";
import { onboardingText } from "@/constants/onboarding";

type OnboardingHeaderProps = {
  showSkip: boolean;
  skipDisabled: boolean;
  onSkip: () => void;
};

/** Brand lockup plus a quiet skip action, shared by every slide. */
export function OnboardingHeader({
  showSkip,
  skipDisabled,
  onSkip,
}: OnboardingHeaderProps) {
  return (
    <View className="w-full max-w-[520px] self-center flex-row items-center justify-between px-6 pb-1 pt-2">
      <View className="flex-row items-center justify-center gap-2.5">
        <View className="h-12 w-12 flex items-center justify-center overflow-hidden rounded-full border border-border bg-card">
          <Image
            source={images.schoolLogo}
            className="h-11 w-11"
            resizeMode="cover"
          />
        </View>
        <View>
          <Text className="text-[15px] font-extrabold tracking-[-0.3px] text-foreground">
            {onboardingText.brandName}
          </Text>
          <Text className="text-[11px] font-medium text-muted-foreground">
            {onboardingText.brandTagline}
          </Text>
        </View>
      </View>

      {/* Skip is removed on the last page; the brand lockup keeps the height stable. */}
      {showSkip ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={onboardingText.skipAccessibilityLabel}
          hitSlop={8}
          disabled={skipDisabled}
          onPress={onSkip}
          className="min-h-[40px] min-w-[64px] items-center justify-center rounded-full bg-secondary px-4"
        >
          <Text className="text-[13px] font-semibold text-foreground">
            {onboardingText.skip}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
