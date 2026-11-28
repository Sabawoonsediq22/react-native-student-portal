import { View } from "react-native";

type ProgressBarProps = {
  value: number;
  tone?: "primary" | "success";
};

/** Runtime widths need inline styles; everything else uses tokens. */
export function ProgressBar({ value, tone = "primary" }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <View
      className="h-2 w-full overflow-hidden rounded-full bg-primary-soft"
      accessibilityRole="progressbar"
      accessibilityLabel={`${Math.round(clamped)} percent`}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
    >
      <View
        style={{ width: `${clamped}%` }}
        className={`h-full rounded-full ${
          tone === "success" ? "bg-success" : "bg-primary"
        }`}
      />
    </View>
  );
}
