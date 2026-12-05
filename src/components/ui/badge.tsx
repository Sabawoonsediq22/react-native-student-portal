import { View } from "react-native";
import { Badge as ReusableBadge } from "@/components/ui/badge-base";
import { Text } from "@/components/ui/text";

export type BadgeTone =
  | "primary"
  | "success"
  | "destructive"
  | "warning"
  | "info"
  | "neutral";

const TONE_CLASSES: Record<
  BadgeTone,
  { container: string; dot: string; text: string }
> = {
  primary: {
    container: "border-primary",
    dot: "bg-primary",
    text: "text-primary",
  },
  success: {
    container: "border-success",
    dot: "bg-success",
    text: "text-success",
  },
  destructive: {
    container: "border-destructive",
    dot: "bg-destructive",
    text: "text-destructive",
  },
  warning: {
    container: "border-warning",
    dot: "bg-warning",
    text: "text-warning",
  },
  info: { container: "border-info", dot: "bg-info", text: "text-info" },
  neutral: {
    container: "border-border",
    dot: "bg-muted-foreground",
    text: "text-muted-foreground",
  },
};

/** Labeled status pill composed from the Reusables badge primitive. */
export function Badge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: BadgeTone;
}) {
  const classes = TONE_CLASSES[tone];
  return (
    <ReusableBadge
      variant="outline"
      className={`self-start gap-1.5 rounded-full bg-card px-2.5 py-1 ${classes.container}`}
      accessible
      accessibilityLabel={label}
      accessibilityRole="text"
    >
      <View className={`h-1.5 w-1.5 rounded-full ${classes.dot}`} />
      <Text
        className={`text-[11px] font-bold uppercase tracking-[0.4px] ${classes.text}`}
      >
        {label}
      </Text>
    </ReusableBadge>
  );
}
