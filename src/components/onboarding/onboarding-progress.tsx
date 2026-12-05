import { View } from "react-native";

type OnboardingProgressProps = {
  activeIndex: number;
  total: number;
};

/** Segmented progress bar; segments fill as the student advances. */
export function OnboardingProgress({
  activeIndex,
  total,
}: OnboardingProgressProps) {
  return (
    <View
      className="flex-row items-center gap-1.5"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: total, now: activeIndex + 1 }}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          className={`h-1 flex-1 rounded-full ${
            index <= activeIndex ? "bg-primary" : "bg-border"
          }`}
        />
      ))}
    </View>
  );
}
