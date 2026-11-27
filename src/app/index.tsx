import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StatusBar,
  StyleSheet,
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
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.screen}>
        <FlatList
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
            <View style={[styles.page, { width }]}>
              <View style={[styles.card, compact && styles.compactCard]}>
                <View style={styles.topRow}>
                  <View style={styles.brand}>
                    <Image source={images.schoolLogo} style={styles.logo} resizeMode="cover" />
                    <Text className="font-bold text-foreground" style={styles.brandName}>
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
                    <Text className="text-foreground" style={styles.skip}>
                      {onboardingText.skip}
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.intro}>
                  <Text className="font-bold text-foreground" style={styles.title}>
                    {item.title}
                  </Text>
                  <Text className="text-muted-foreground" style={styles.description}>
                    {item.description}
                  </Text>
                </View>

                <Image
                  source={item.image}
                  style={[styles.illustration, compact && styles.compactIllustration]}
                  resizeMode="contain"
                  accessibilityLabel={onboardingText.illustrationAccessibilityLabel(item.title)}
                />

                <View
                  style={styles.pagination}
                  accessibilityLabel={onboardingText.pageAccessibilityLabel(
                    index + 1,
                    onboardingPages.length,
                  )}
                >
                  {onboardingPages.map((page, dotIndex) => (
                    <View
                      key={page.title}
                      className={dotIndex === pageIndex ? "bg-primary" : "bg-border"}
                      style={styles.dot}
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
                  <Text className="font-bold text-on-primary" style={styles.buttonText}>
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
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  screen: { flex: 1 },
  page: { flex: 1, paddingHorizontal: 28, paddingVertical: 8 },
  card: {
    flex: 1,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 0,
    paddingTop: 20,
    paddingBottom: 14,
  },
  compactCard: { paddingTop: 12, paddingBottom: 10 },
  topRow: { minHeight: 38, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: { width: 30, height: 30, borderRadius: 15 },
  brandName: { fontSize: 15, letterSpacing: -0.3 },
  skip: { fontSize: 10, fontWeight: "700", letterSpacing: 0.35, padding: 8 },
  intro: { alignItems: "center", marginTop: 20, gap: 9 },
  title: { fontSize: 22, lineHeight: 28, textAlign: "center", letterSpacing: -0.5 },
  description: { fontSize: 13, lineHeight: 19, textAlign: "center", maxWidth: 300 },
  illustration: { width: "100%", flex: 1, minHeight: 150, marginVertical: 8 },
  compactIllustration: { minHeight: 120, marginVertical: 2 },
  pagination: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, paddingVertical: 10 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  buttonText: { fontSize: 15 },
});
