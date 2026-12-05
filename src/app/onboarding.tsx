import { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type FlatList,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Button } from "@/components/ui/button";
import { OnboardingHeader } from "@/components/onboarding/onboarding-header";
import { OnboardingProgress } from "@/components/onboarding/onboarding-progress";
import { OnboardingSlide } from "@/components/onboarding/onboarding-slide";
import { images } from "@/constants/images";
import {
  onboardingPages,
  onboardingText,
  type OnboardingPage,
} from "@/constants/onboarding";
import { useOnboardingGate } from "@/hooks/use-onboarding-gate";

const TOTAL_PAGES = onboardingPages.length;

export default function OnboardingScreen() {
  const { width, height } = useWindowDimensions();
  const { ready, isSaving, completeOnboarding } = useOnboardingGate();
  const listRef = useRef<FlatList<OnboardingPage>>(null);
  const scrollX = useMemo(() => new Animated.Value(0), []);
  const [pageIndex, setPageIndex] = useState(0);
  const [listHeight, setListHeight] = useState(0);

  const isLastPage = pageIndex === TOTAL_PAGES - 1;
  const buttonLabel = isSaving
    ? onboardingText.saving
    : isLastPage
      ? onboardingText.begin
      : onboardingText.next;

  const goNext = () => {
    if (isLastPage) {
      void completeOnboarding();
      return;
    }

    const nextIndex = pageIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setPageIndex(nextIndex);
  };

  const onMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    if (nextIndex !== pageIndex) setPageIndex(nextIndex);
  };

  const signIn = () => {
    // Signing in means onboarding is done, so remember it as well.
    if (isSaving) return;
    void completeOnboarding();
  };

  const renderItem = ({ item, index }: ListRenderItemInfo<OnboardingPage>) => (
    <OnboardingSlide
      page={item}
      index={index}
      width={width}
      height={listHeight}
      compact={height < 720}
      scrollX={scrollX}
    />
  );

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
        <OnboardingHeader
          showSkip={!isLastPage}
          skipDisabled={isSaving}
          onSkip={() => void completeOnboarding()}
        />

        <Animated.FlatList
          ref={listRef}
          className="flex-1"
          onLayout={(event) => setListHeight(event.nativeEvent.layout.height)}
          data={onboardingPages}
          horizontal
          pagingEnabled
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          initialNumToRender={TOTAL_PAGES}
          windowSize={TOTAL_PAGES}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: true },
          )}
          onMomentumScrollEnd={onMomentumScrollEnd}
          scrollEventThrottle={16}
        />

        <View className="w-full max-w-[520px] self-center px-6 pb-2 pt-5">
          <OnboardingProgress activeIndex={pageIndex} total={TOTAL_PAGES} />

          <View className="mt-5">
            <Button
              label={buttonLabel}
              loading={isSaving}
              onPress={goNext}
              accessibilityHint={
                isLastPage
                  ? "Open the sign in screen"
                  : "Go to the next onboarding step"
              }
            />
          </View>

          {/* Height is reserved so the primary button never shifts between pages. */}
          <View className="mt-4 h-6 items-center justify-center">
            {isLastPage ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={onboardingText.signInAccessibilityLabel}
                hitSlop={10}
                disabled={isSaving}
                onPress={signIn}
                className="flex-row items-center gap-1"
              >
                <Text className="text-[12px] text-muted-foreground">
                  {onboardingText.signInPrompt}
                </Text>
                <Text className="text-[12px] font-bold text-primary">
                  {onboardingText.signInAction}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
