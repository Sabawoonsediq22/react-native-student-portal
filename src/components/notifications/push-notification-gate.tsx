import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import { AppState, Platform } from "react-native";
import { registerPushToken } from "@/lib/api";
import { registerForPushNotifications } from "@/lib/push-notifications";
import { pushNotificationDataSchema } from "@/lib/validation";

/** Registers the device and routes taps on incoming pushes. Renders nothing. */
export function PushNotificationGate() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const handledId = useRef<string | null>(null);
  const registeringRef = useRef(false);
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const register = async () => {
      if (registeringRef.current) return;
      registeringRef.current = true;
      try {
        const ok = await registerForPushNotifications();
        // Retry once shortly after a failed attempt (e.g. transient network/auth timing).
        if (!ok) {
          setTimeout(() => {
            void registerForPushNotifications();
          }, 4000);
        }
      } finally {
        registeringRef.current = false;
      }
    };

    void register();

    // Re-register when the app returns to the foreground: the first attempt
    // may have run before the student session (or a token) was available, and
    // tokens can be rotated while the app is backgrounded.
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") void register();
    });

    const receivedSubscription = Notifications.addNotificationReceivedListener(() => {
      // A push means server data changed: refresh every student query so the
      // screen behind the notification is already current when opened.
      void queryClient.invalidateQueries({ queryKey: ["student"] });
    });

    const tokenSubscription =
      Platform.OS === "ios" || Platform.OS === "android"
        ? Notifications.addPushTokenListener((token) => {
            const platform = Platform.OS === "ios" ? "ios" : "android";
            void registerPushToken({ token: token.data, platform }).catch(
              () => undefined,
            );
          })
        : null;

    return () => {
      receivedSubscription.remove();
      tokenSubscription?.remove();
      appState.remove();
    };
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
            : target === "enrollment"
              ? "/home"
              : target === "profile"
                ? "/profile"
                : "/notifications",
    );
  }, [response, router]);

  return null;
}
