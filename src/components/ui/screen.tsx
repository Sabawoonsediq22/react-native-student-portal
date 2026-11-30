import type { ReactNode } from "react";
import { StatusBar } from "expo-status-bar";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { brandColors } from "@/theme";

type ScreenProps = {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
};

const styles = StyleSheet.create({
  content: {
    // Keep the scroll content at its natural height instead of stretching it
    // to the viewport. This keeps short screens and their sections grouped.
    flexGrow: 0,
    justifyContent: "flex-start",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
});

/** Standard safe-area + scroll shell shared by every student screen. */
export function Screen({ children, refreshing = false, onRefresh }: ScreenProps) {
  return (
    <View className="flex-1 bg-background">
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={brandColors.primary}
                colors={[brandColors.primary]}
              />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
