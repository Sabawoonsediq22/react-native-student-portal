import "../../global.css";
import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PortalHost } from "@rn-primitives/portal";
import { NotificationReadProvider } from "@/components/notifications/notification-read-provider";
import { queryClient, startQueryFocusTracking } from "@/lib/query-client";

export default function RootLayout() {
  useEffect(() => startQueryFocusTracking(), []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <NotificationReadProvider>
            <>
              <Stack screenOptions={{ headerShown: false }} />
              <PortalHost />
            </>
          </NotificationReadProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Last-resort screen for render errors, with a one-tap recovery path. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    if (__DEV__) console.error(error);
  }, [error]);

  return (
    <View className="flex-1 items-center justify-center bg-background px-6">
      <StatusBar style="auto" />
      <Text className="text-center text-[22px] font-extrabold text-foreground">
        Something went wrong
      </Text>
      <Text className="mt-2 max-w-[340px] text-center text-[14px] leading-[21px] text-muted-foreground">
        The app hit an unexpected error. Your data is safe — try again to keep
        going.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Try again"
        onPress={() => void retry()}
        className="mt-6 min-h-12 justify-center rounded-full bg-primary px-7"
      >
        <Text className="text-[14px] font-bold text-on-primary">Try again</Text>
      </Pressable>
    </View>
  );
}
