import { Image, Text, View } from "react-native";
import { images } from "@/constants/images";
import { onboardingText } from "@/constants/onboarding";

/** Brand lockup shown above the welcome screen. */
export function OnboardingHeader() {
  return (
    <View className="w-full max-w-[520px] self-center flex-row items-center px-6 pb-1 pt-2">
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
    </View>
  );
}
