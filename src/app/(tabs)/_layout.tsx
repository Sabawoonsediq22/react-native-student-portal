import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Tabs, useRouter } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { PushNotificationGate } from "@/components/notifications/push-notification-gate";
import { BottomTabBar } from "@/components/ui/bottom-tab-bar";
import { TABS } from "@/constants/tabs";
import { getToken } from "@/lib/auth";
import { brandColors } from "@/theme";

export const unstable_settings = {
  initialRouteName: "home",
};

/** Authenticated tab area; redirects to sign-in when no token is stored. */
export default function TabsLayout() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    getToken()
      .then((token) => {
        if (!active) return;
        if (!token) {
          router.replace("/login");
          return;
        }
        setCheckingSession(false);
      })
      .catch(() => {
        if (active) router.replace("/login");
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (checkingSession) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <StatusBar style="auto" />
        <ActivityIndicator color={brandColors.primary} />
      </View>
    );
  }

  return (
    <>
      <PushNotificationGate />
      <Tabs
        tabBar={(props) => <BottomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
        }}
      >
        {TABS.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
            }}
          />
        ))}
      </Tabs>
    </>
  );
}
