import { Platform, type ViewStyle } from "react-native";
import { brandColors } from "@/theme";

/**
 * Shadows need platform-specific props, so they live here instead of
 * NativeWind classes (see AGENTS.md styling rules).
 */

/** Soft lift for small floating cards and chips. */
export const floatingShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#0A3C3F",
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
    },
    android: { elevation: 3 },
    default: {},
  }) ?? {};

/** Brand-tinted glow under the primary action button. */
export const primaryButtonShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: brandColors.primary,
      shadowOpacity: 0.28,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
    android: { elevation: 6 },
    default: {},
  }) ?? {};

/** Lifted glow while the primary action is hovered (desktop web). */
export const primaryButtonHoverShadow: ViewStyle =
  Platform.select<ViewStyle>({
    web: {
      // ~35% alpha: keeps the glow soft instead of a hard drop shadow.
      boxShadow: `0 12px 28px ${brandColors.primary}59`,
    },
    ios: {
      shadowColor: brandColors.primary,
      shadowOpacity: 0.34,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
    },
    android: { elevation: 9 },
    default: {},
  }) ?? {};
