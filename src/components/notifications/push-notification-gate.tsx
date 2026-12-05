import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import { registerForPushNotifications } from "@/lib/push-notifications";
import { pushNotificationDataSchema } from "@/lib/validation";

/** Registers the device and routes taps on incoming pushes. Renders nothing. */
export function PushNotificationGate() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const handledId = useRef<string | null>(null);
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    void registerForPushNotifications();
    const subscription = Notifications.addNotificationReceivedListener(() => {
      void queryClient.invalidateQueries({
        queryKey: ["student", "notifications"],
      });
    });
    return () => subscription.remove();
  }, [queryClient]);

  useEffect(() => {
    if (!response) return;
    const id = response.notification.request.identifier;
    if (handledId.current === id) return;
    handledId.current = id;

    const parsed = pushNotificationDataSchema.safeParse(
      response.notification.request.content.data,
    );
    Notifications.clearLastNotificationResponse();

    if (!parsed.success) {
      router.push("/notifications");
      return;
    }

    const { target, targetId } = parsed.data;
    if (target === "result" && targetId) {
      router.push({
        pathname: "/exam-detail/[id]",
        params: { id: targetId },
      });
      return;
    }
    router.push(
      target === "fees"
        ? "/fees"
        : target === "exams"
          ? "/exams"
          : target === "attendance"
            ? "/attendance"
            : "/notifications",
    );
  }, [response, router]);

  return null;
}
