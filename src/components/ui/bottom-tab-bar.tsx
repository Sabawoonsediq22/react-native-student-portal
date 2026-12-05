import { useContext } from "react";
import {
  BottomTabBarHeightCallbackContext,
  type BottomTabBarProps,
} from "expo-router/tabs";
import { Pressable, Text, View } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { TABS } from "@/constants/tabs";
import { brandColors } from "@/theme";

/** Compact, label-led tab navigation for authenticated student routes. */
export function BottomTabBar({
  state,
  insets,
  navigateToTab,
}: BottomTabBarProps) {
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Main navigation"
      className="border-t border-border bg-card px-2"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
      onLayout={(event) => onHeightChange?.(event.nativeEvent.layout.height)}
    >
      <View className="flex-row">
        {state.routes.map((route, index) => {
          const tab = TABS.find((item) => item.name === route.name);
          if (!tab) return null;
          const focused = state.index === index;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.title}
              accessibilityState={{ selected: focused }}
              onPress={() => navigateToTab(route.key)}
              className="min-h-[62px] flex-1 items-center justify-center gap-1 rounded-2xl"
            >
              <View
                className={`h-7 min-w-10 items-center justify-center px-2 ${focused ? "bg-primary rounded-2xl" : "bg-transparent"}`}
              >
                <AppIcon
                  name={tab.icon}
                  size={19}
                  active={focused}
                  color={
                    focused
                      ? brandColors.onPrimary
                      : brandColors.mutedForeground
                  }
                />
              </View>
              <Text
                className={`text-[10px] font-bold ${focused ? "text-primary" : "text-muted-foreground"}`}
              >
                {tab.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
