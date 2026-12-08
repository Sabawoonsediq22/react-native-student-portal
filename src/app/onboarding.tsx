import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Button } from "@/components/ui/button";
import { OnboardingContent } from "@/components/onboarding/onboarding-content";
import { OnboardingHeader } from "@/components/onboarding/onboarding-header";
import { images } from "@/constants/images";
import { onboardingPage, onboardingText } from "@/constants/onboarding";
import { useOnboardingGate } from "@/hooks/use-onboarding-gate";

export default function OnboardingScreen() {
  const { height } = useWindowDimensions();
  const { ready, isSaving, completeOnboarding } = useOnboardingGate();

  const getStarted = () => {
    if (isSaving) return;
    void completeOnboarding();
  };

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <StatusBar style="auto" />
        <Image
          source={images.schoolLogo}
          className="mb-4 h-14 w-14 rounded-full"
          resizeMode="cover"
        />
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="auto" />

      {/* Soft ambient brand shapes behind the content */}
      <View pointerEvents="none" className="absolute inset-0">
        <View className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-soft opacity-70" />
        <View className="absolute -left-28 bottom-16 h-64 w-64 rounded-full bg-primary-soft opacity-40" />
      </View>

      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <OnboardingHeader />

        <OnboardingContent page={onboardingPage} compact={height < 720} />

        <View className="w-full max-w-[520px] self-center px-6 pb-2 pt-5">
          <Button
            label={isSaving ? onboardingText.saving : onboardingText.begin}
            loading={isSaving}
            onPress={getStarted}
            accessibilityHint={onboardingText.beginAccessibilityHint}
          />

          <View className="mt-4 h-6 items-center justify-center">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={onboardingText.signInAccessibilityLabel}
              hitSlop={10}
              disabled={isSaving}
              onPress={getStarted}
              className="flex-row items-center gap-1"
            >
              <Text className="text-[12px] text-muted-foreground">
                {onboardingText.signInPrompt}
              </Text>
              <Text className="text-[12px] font-bold text-primary">
                {onboardingText.signInAction}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
