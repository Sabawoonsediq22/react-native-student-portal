import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";

/** Friendly fallback for broken or stale deep links. */
export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View className="items-center py-16">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-soft">
          <AppIcon name="empty" size={28} />
        </View>
        <Text className="mt-5 text-center text-[20px] font-extrabold text-foreground">
          Page not found
        </Text>
        <Text className="mt-2 max-w-[320px] text-center text-[13px] leading-[20px] text-muted-foreground">
          This link may be broken or the page may have moved.
        </Text>
        <View className="mt-6 w-full max-w-[280px]">
          <Button
            label="Go home"
            onPress={() => router.replace("/")}
            withArrow={false}
          />
        </View>
      </View>
    </Screen>
  );
}
