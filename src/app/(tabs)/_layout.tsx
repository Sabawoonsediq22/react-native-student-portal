import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Tabs, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppIcon, type IconName } from "@/components/ui/app-icon";
import { getToken } from "@/lib/auth";
import { brandColors } from "@/theme";

type TabConfig = {
  name: string;
  title: string;
  activeIcon: IconName;
  inactiveIcon: IconName;
};

export const unstable_settings = {
  initialRouteName: "home",
};

const TABS: TabConfig[] = [
  {
    name: "home",
    title: "Home",
    activeIcon: "home",
    inactiveIcon: "home-outline",
  },
  {
    name: "attendance",
    title: "Attendance",
    activeIcon: "calendar",
    inactiveIcon: "calendar-outline",
  },
  {
    name: "exams",
    title: "Exams",
    activeIcon: "document-text",
    inactiveIcon: "document-text-outline",
  },
  {
    name: "fees",
    title: "Fees",
    activeIcon: "wallet",
    inactiveIcon: "wallet-outline",
  },
  {
    name: "profile",
    title: "Profile",
    activeIcon: "person-circle",
    inactiveIcon: "person-circle-outline",
  },
];

const tabBarLabelStyle = StyleSheet.create({
  label: {
    fontSize: 10,
    fontWeight: "600",
  },
}).label;

/** Authenticated tab area; redirects to sign-in when no token is stored. */
export default function TabsLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
        <StatusBar style="dark" />
        <ActivityIndicator color={brandColors.primary} />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: brandColors.primary,
        tabBarInactiveTintColor: brandColors.mutedForeground,
        tabBarLabelStyle,
        tabBarStyle: {
          backgroundColor: brandColors.card,
          borderTopColor: brandColors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 58 + (insets.bottom || 0),
          paddingBottom: insets.bottom || 6,
          paddingTop: 6,
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, focused, size }) => (
              <AppIcon
                name={focused ? tab.activeIcon : tab.inactiveIcon}
                size={size ?? 22}
                color={typeof color === "string" ? color : brandColors.primary}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
