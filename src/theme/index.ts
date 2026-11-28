/**
 * Semantic token names available as NativeWind utilities.
 * Their values live only in ../../global.css.
 */
export const colorTokenNames = [
  "background",
  "foreground",
  "card",
  "border",
  "primary",
  "on-primary",
  "primary-soft",
  "primary-muted",
  "secondary",
  "muted",
  "muted-foreground",
  "accent",
  "input",
  "destructive",
  "success",
  "warning",
  "info",
  "sidebar",
  "popover",
  "brand-ink",
] as const;

export type ColorTokenName = (typeof colorTokenNames)[number];
export type ThemeMode = "light" | "dark";

/** Font family configured in global.css; load its font asset before using it. */
export const fontFamilyName = "Inter" as const;

/**
 * Raw brand values for React Native APIs that cannot read CSS tokens
 * (shadow colors, spinners, status bar). Keep in sync with global.css.
 */
export const brandColors = {
  primary: "#039FA8",
  onPrimary: "#FFFFFF",
  primarySoft: "#E4F5F6",
  card: "#FFFFFF",
  foreground: "#212121",
  mutedForeground: "#666666",
  border: "#E8E8E8",
  success: "#178C42",
  destructive: "#DA281B",
  warning: "#FA5660",
  info: "#1E6DEB",
  /** TextInput.placeholderTextColor cannot read a NativeWind token. */
  inputPlaceholder: "#949494",
} as const;
