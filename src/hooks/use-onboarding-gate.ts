import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import {
  onboardingCompletionKey,
  onboardingCompletionValue,
} from "@/constants/onboarding";

/**
 * Owns the "has the student seen onboarding?" check and the one-time write
 * that skips it on future launches. Non-sensitive preference only, so
 * AsyncStorage is the right store here.
 */
export function useOnboardingGate() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(onboardingCompletionKey)
      .then((value) => {
        if (!active) return;
        // Already onboarded: go straight to sign in.
        if (value === onboardingCompletionValue) router.replace("/(auth)/login");
        else setReady(true);
      })
      // If storage fails, still show onboarding instead of blocking the app.
      .catch(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const completeOnboarding = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      await AsyncStorage.setItem(onboardingCompletionKey, onboardingCompletionValue);
    } catch {
      // Storage is a nice-to-have: never block the student from signing in.
    } finally {
      router.replace("/(auth)/login");
    }
  }, [isSaving, router]);

  return { ready, isSaving, completeOnboarding };
}
