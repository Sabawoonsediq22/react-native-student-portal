import { useContext, useMemo } from "react";
import {
  BottomTabBarHeightCallbackContext,
  type BottomTabBarProps,
} from "expo-router/tabs";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { AppIcon, type IconName } from "@/components/ui/app-icon";
import { TABS } from "@/constants/tabs";
import { brandColors } from "@/theme";

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

type TabButtonProps = {
  label: string;
  icon: IconName;
  focused: boolean;
  onPress: () => void;
};

function TabButton({ label, icon, focused, onPress }: TabButtonProps) {
  const scale = useMemo(() => new Animated.Value(1), []);

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 40,
      bounciness: 2,
    }).start();
  };

  return (
    <View className="min-w-[56px] flex-1 items-center justify-center">
      <Animated.View className="w-full" style={{ transform: [{ scale }] }}>
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel={label}
          accessibilityState={{ selected: focused }}
          android_ripple={{
            color: brandColors.primarySoft,
            borderless: true,
            radius: 28,
          }}
          onPress={onPress}
          onPressIn={() => animateTo(0.96)}
          onPressOut={() => animateTo(1)}
          className="min-h-[56px] w-full items-center justify-center gap-1 rounded-xl px-1"
        >
          <View
            className={`h-[3px] w-6 rounded-full ${
              focused ? "bg-primary" : "bg-transparent"
            }`}
          />
          <View
            className={`h-[30px] w-[42px] items-center justify-center ${
              focused ? "bg-primary-soft rounded-full" : "bg-transparent"
            }`}
          >
            <AppIcon
              name={icon}
              size={21}
              strokeWidth={focused ? 2.5 : 1.8}
              color={
                focused ? brandColors.primary : brandColors.mutedForeground
              }
            />
          </View>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            className={`text-[10px] font-bold ${
              focused ? "text-primary" : "text-muted-foreground"
            }`}
          >
            {label}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

/** Icon-first bottom navigation with clear active, pressed and accessible states. */
export function BottomTabBar({ state, insets, navigateToTab }: BottomTabBarProps) {
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);
  const bottomPadding = Math.max(insets.bottom, 6);

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Main navigation"
      className="border-t border-border bg-card"
      style={[styles.bar, { paddingBottom: bottomPadding }]}
      onLayout={(event) => onHeightChange?.(event.nativeEvent.layout.height)}
    >
      <View className="flex-row items-stretch px-2">
        {state.routes.map((route, index) => {
          const tab = TABS.find((item) => item.name === route.name);
          if (!tab) return null;

          return (
            <TabButton
              key={route.key}
              label={tab.title}
              icon={tab.icon}
              focused={state.index === index}
              onPress={() => navigateToTab(route.key)}
            />
          );
        })}
      </View>
    </View>
  );
}
