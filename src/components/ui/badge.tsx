import { Text, View } from "react-native";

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
    container: "border-primary bg-card",
    dot: "bg-primary",
    text: "text-primary",
  },
  success: {
    container: "border-success bg-card",
    dot: "bg-success",
    text: "text-success",
  },
  destructive: {
    container: "border-destructive bg-card",
    dot: "bg-destructive",
    text: "text-destructive",
  },
  warning: {
    container: "border-warning bg-card",
    dot: "bg-warning",
    text: "text-warning",
  },
  info: {
    container: "border-info bg-card",
    dot: "bg-info",
    text: "text-info",
  },
  neutral: {
    container: "border-border bg-card",
    dot: "bg-muted-foreground",
    text: "text-muted-foreground",
  },
};

type BadgeProps = {
  label: string;
  tone?: BadgeTone;
};

/** Status pill: color is supported by a visible label and dot. */
export function Badge({ label, tone = "neutral" }: BadgeProps) {
  const classes = TONE_CLASSES[tone];

  return (
    <View
      className={`flex-row items-center gap-1.5 self-start rounded-full border px-2.5 py-1 ${classes.container}`}
      accessible
      accessibilityLabel={label}
      accessibilityRole="text"
    >
      <View className={`h-1.5 w-1.5 rounded-full ${classes.dot}`} />
      <Text
        className={`text-[10px] font-bold uppercase tracking-[0.4px] ${classes.text}`}
      >
        {label}
      </Text>
    </View>
  );
}
