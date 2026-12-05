import "../../global.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PortalHost } from "@rn-primitives/portal";
import { NotificationReadProvider } from "@/components/notifications/notification-read-provider";
import { queryClient } from "@/lib/query-client";

export default function RootLayout() {
  return (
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
  );
}
