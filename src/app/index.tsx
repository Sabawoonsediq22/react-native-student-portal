import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StatusBar,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { images } from "@/constants/images";
import {
  onboardingCompletionKey,
  onboardingCompletionValue,
  onboardingPages,
  onboardingText,
} from "@/constants/onboarding";

export default function Index() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<(typeof onboardingPages)[number]>>(null);
  const [ready, setReady] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(onboardingCompletionKey)
      .then((value) => {
        if (!active) return;
        if (value === onboardingCompletionValue) router.replace("/(auth)/login");
        else setReady(true);
      })
      .catch(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const finishOnboarding = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await AsyncStorage.setItem(onboardingCompletionKey, onboardingCompletionValue);
      router.replace("/(auth)/login");
    } catch {
      setSaving(false);
    }
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    if (nextIndex !== pageIndex) setPageIndex(nextIndex);
  };

  const goNext = () => {
    if (pageIndex === onboardingPages.length - 1) {
      void finishOnboarding();
      return;
    }
    const nextIndex = pageIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setPageIndex(nextIndex);
  };

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator />
      </View>
    );
  }

  const compact = height < 700;

  return (
    <View className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <StatusBar barStyle="dark-content" />
        <FlatList
          className="flex-1"
          ref={listRef}
          data={onboardingPages as unknown as (typeof onboardingPages)[number][]}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.title}
          onMomentumScrollEnd={onScroll}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
          renderItem={({ item, index }) => (
            <View className="flex-1 px-7 py-2" style={{ width }}>
              <View className={compact ? "flex-1 pt-3 pb-2" : "flex-1 pt-5 pb-3"}>
                <View className="min-h-[38px] flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Image
                      source={images.schoolLogo}
                      className="h-[30px] w-[30px] rounded-full"
                      resizeMode="cover"
                    />
                    <Text className="text-[15px] font-bold tracking-[-0.3px] text-foreground">
                      {onboardingText.brandName}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={onboardingText.skipAccessibilityLabel}
                    hitSlop={12}
                    onPress={() => void finishOnboarding()}
                    disabled={saving}
                  >
                    <Text className="p-2 text-[10px] font-bold tracking-[0.35px] text-foreground">
                      {onboardingText.skip}
                    </Text>
                  </Pressable>
                </View>

                <View className="mt-5 items-center gap-2">
                  <Text className="text-center text-[22px] font-bold leading-7 tracking-[-0.5px] text-foreground">
                    {item.title}
                  </Text>
                  <Text className="max-w-[300px] text-center text-[13px] leading-[19px] text-muted-foreground">
                    {item.description}
                  </Text>
                </View>

                <Image
                  source={item.image}
                  className={
                    compact
                      ? "my-0.5 min-h-[120px] w-full flex-1"
                      : "my-2 min-h-[150px] w-full flex-1"
                  }
                  resizeMode="contain"
                  accessibilityLabel={onboardingText.illustrationAccessibilityLabel(item.title)}
                />

                <View
                  className="flex-row items-center justify-center gap-[7px] py-2.5"
                  accessibilityLabel={onboardingText.pageAccessibilityLabel(
                    index + 1,
                    onboardingPages.length,
                  )}
                >
                  {onboardingPages.map((page, dotIndex) => (
                    <View
                      key={page.title}
                      className={`h-[7px] w-[7px] rounded-full ${
                        dotIndex === pageIndex ? "bg-primary" : "bg-border"
                      }`}
                    />
                  ))}
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={goNext}
                  disabled={saving}
                  className="mt-4 min-h-[52px] w-full items-center justify-center rounded-xl bg-primary px-6 py-3"
                  style={({ pressed }) => ({ opacity: pressed ? 0.84 : 1 })}
                >
                  <Text className="text-[15px] font-bold text-on-primary">
                    {saving
                      ? onboardingText.saving
                      : index === onboardingPages.length - 1
                        ? onboardingText.begin
                        : onboardingText.next}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      </SafeAreaView>
    </View>
  );
}
