import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { AndroidImportance, AndroidNotificationVisibility } from "expo-notifications";
import { Platform } from "react-native";
import { registerPushToken } from "@/lib/api";
import { brandColors } from "@/theme";

// Versioned so existing installs pick up corrected Android channel settings
// (Android notification channels are immutable after creation).
const CHANNEL_ID = "default-v2";

// Push is native-only; the web build must not register a handler.
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

/** EAS sets this in app config; EXPO_PUBLIC_EAS_PROJECT_ID is the manual override. */
function getProjectId(): string | null {
  const configValue = Constants.expoConfig?.extra?.eas?.projectId;
  if (typeof configValue === "string" && configValue.length > 0) {
    return configValue;
  }
  const easValue = Constants.easConfig?.projectId;
  if (typeof easValue === "string" && easValue.length > 0) {
    return easValue;
  }
  return process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? null;
}

function logPushIssue(message: string, error?: unknown) {
  if (!__DEV__) return;
  if (error) {
    console.warn(`[push] ${message}`, error);
  } else {
    console.warn(`[push] ${message}`);
  }
}

/**
 * Requests permission and registers the Expo push token with the student API.
 * Returns false when push is unavailable (simulator, denied permission, or
 * missing EAS project configuration) so callers can stay silent.
 */
export async function registerForPushNotifications(): Promise<boolean> {
  if (!Device.isDevice) {
    logPushIssue("Skipped: push notifications require a physical device.");
    return false;
  }
  if (Platform.OS !== "ios" && Platform.OS !== "android") return false;

  const projectId = getProjectId();
  if (!projectId) {
    logPushIssue("Skipped: missing EAS project ID for push registration.");
    return false;
  }

  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "General",
        importance: AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: brandColors.primary,
        sound: "default",
        enableVibrate: true,
        showBadge: true,
        lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
      });
    }

    let permission = await Notifications.getPermissionsAsync();
    if (!permission.granted && permission.canAskAgain) {
      permission = await Notifications.requestPermissionsAsync();
    }
    if (!permission.granted) {
      logPushIssue("Skipped: notification permission not granted.");
      return false;
    }

    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    if (!token.data) {
      logPushIssue("Skipped: Expo push token was empty.");
      return false;
    }

    await registerPushToken({ token: token.data, platform: Platform.OS });
    return true;
  } catch (error) {
    logPushIssue("Push registration failed.", error);
    return false;
  }
}
