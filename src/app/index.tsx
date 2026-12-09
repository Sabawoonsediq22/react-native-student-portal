import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { ActivityIndicator, Image, View } from "react-native";
import { images } from "@/constants/images";
import {
  onboardingCompletionKey,
  onboardingCompletionValue,
} from "@/constants/onboarding";
import { clearSession, hasValidSession } from "@/lib/auth";
import { brandColors } from "@/theme";

type Destination = "/onboarding" | "/login" | "/home";

/**
 * Entry route. Onboarding owns the first launch, then the signed-in student
 * goes to the tab home and everyone else goes to sign-in.
 */
export default function AppEntryScreen() {
  const router = useRouter();
  const [destination, setDestination] = useState<Destination | null>(null);

  useEffect(() => {
    let active = true;

    async function decide() {
      let onboarded = false;
      try {
        const value = await AsyncStorage.getItem(onboardingCompletionKey);
        onboarded = value === onboardingCompletionValue;
      } catch {
        onboarded = false;
      }

      let signedIn = false;
      if (onboarded) {
        try {
          signedIn = await hasValidSession();
          // Drop an expired session instead of showing a broken shell.
          if (!signedIn) await clearSession().catch(() => undefined);
        } catch {
          signedIn = false;
        }
      }

      if (!active) return;
      setDestination(
        !onboarded ? "/onboarding" : signedIn ? "/home" : "/login",
      );
    }

    void decide();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!destination) return;
    router.replace(destination);
  }, [destination, router]);

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <StatusBar style="auto" />
      <Image
        source={images.schoolLogo}
        className="mb-4 h-14 w-14 rounded-full"
        resizeMode="cover"
      />
      <ActivityIndicator color={brandColors.primary} />
    </View>
  );
}
