import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useNotificationRead } from "@/components/notifications/notification-read-provider";
import { AppIcon } from "@/components/ui/app-icon";
import { useStudentNotifications } from "@/hooks/use-student-data";

/** Header shortcut to the notification center with a live unread badge. */
export function NotificationBell() {
  const router = useRouter();
  const notifications = useStudentNotifications();
  const { unreadCount } = useNotificationRead();
  const count = unreadCount(notifications.data ?? []);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        count > 0
          ? `Notifications, ${count} unread`
          : "Notifications, none unread"
      }
      hitSlop={8}
      onPress={() => router.push("/notifications")}
      className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card"
    >
      <AppIcon name="bell" size={20} />
      {count > 0 ? (
        <View className="absolute -right-1 -top-1 h-5 min-w-[20px] items-center justify-center rounded-full bg-destructive px-1">
          <Text className="text-[10px] font-bold text-on-primary">
            {count > 9 ? "9+" : count}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
