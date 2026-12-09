import { useCallback } from "react";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useNotificationRead } from "@/components/notifications/notification-read-provider";
import type { IconName } from "@/components/ui/app-icon";
import { Card } from "@/components/ui/card";
import { IconChip } from "@/components/ui/icon-chip";
import { Screen } from "@/components/ui/screen";
import { DetailHeader } from "@/components/ui/screen-header";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { images } from "@/constants/images";
import { useStudentNotifications } from "@/hooks/use-student-data";
import { formatDate } from "@/lib/utils";
import type { StudentNotification } from "@/types";

const ICON_BY_TYPE: Record<StudentNotification["type"], IconName> = {
  warning: "alert",
  success: "present",
  info: "bell",
};

/** Notification center for alerts derived from the student's own records. */
export default function NotificationsScreen() {
  const router = useRouter();
  const query = useStudentNotifications();
  const { isRead, markRead, markAllRead, unreadCount } = useNotificationRead();

  const items = query.data ?? [];
  const unread = unreadCount(items);

  const refresh = useCallback(() => {
    void query.refetch();
  }, [query]);

  const openNotification = (item: StudentNotification) => {
    markRead(item.id);
    if (item.target === "result" && item.targetId) {
      router.push({
        pathname: "/exam-detail/[id]",
        params: { id: item.targetId },
      });
      return;
    }
    router.push(
      item.target === "fees"
        ? "/fees"
        : item.target === "exams"
          ? "/exams"
          : item.target === "enrollment"
            ? "/home"
            : "/attendance",
    );
  };

  return (
    <Screen refreshing={query.isFetching} onRefresh={refresh}>
      <DetailHeader
        title="Notifications"
        onBack={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
      />

      <View className="mb-4 flex-row items-end justify-between gap-3">
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-[1.2px] text-primary">
            Student portal
          </Text>
          <Text className="mt-1 text-[20px] font-extrabold text-foreground">
            Your updates
          </Text>
          <Text className="mt-1 text-[12px] text-muted-foreground">
            From your fees, exams and attendance.
          </Text>
        </View>
        {unread > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mark all notifications as read"
            hitSlop={8}
            onPress={() => markAllRead(items)}
            className="rounded-full border border-border bg-card px-3 py-2"
          >
            <Text className="text-[11px] font-bold text-primary">
              Mark all read
            </Text>
          </Pressable>
        ) : null}
      </View>

      {query.isPending ? (
        <LoadingState label="Loading your notifications…" />
      ) : null}

      {query.isError && items.length === 0 ? (
        <ErrorState
          title="Couldn't load notifications"
          message="Check your connection and try again."
          onRetry={refresh}
        />
      ) : null}

      {query.isError && items.length > 0 ? (
        <View className="mb-4">
          <InlineError
            message="Notifications could not be refreshed."
            onRetry={refresh}
          />
        </View>
      ) : null}

      {query.isSuccess && items.length === 0 ? (
        <EmptyState
          image={images.updatesIllustration}
          title="You're all caught up"
          description="Fee, exam and attendance updates will appear here."
        />
      ) : null}

      {items.length > 0 ? (
        <View className="gap-3">
          {items.map((item) => (
            <Card
              key={item.id}
              onPress={() => openNotification(item)}
              accessibilityLabel={`Open ${item.title}`}
              className="py-3"
            >
              <View className="flex-row items-start gap-3">
                <IconChip name={ICON_BY_TYPE[item.type]} />
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Text className="flex-1 text-[13px] font-bold text-foreground">
                      {item.title}
                    </Text>
                    {!isRead(item.id) ? (
                      <View
                        accessibilityRole="text"
                        accessibilityLabel="Unread"
                        className="h-2 w-2 rounded-full bg-primary"
                      />
                    ) : null}
                  </View>
                  <Text className="mt-1 text-[12px] leading-[18px] text-muted-foreground">
                    {item.body}
                  </Text>
                  <Text className="mt-1 text-[10px] text-muted-foreground">
                    {formatDate(item.createdAt.slice(0, 10), "medium")}
                  </Text>
                </View>
              </View>
            </Card>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
