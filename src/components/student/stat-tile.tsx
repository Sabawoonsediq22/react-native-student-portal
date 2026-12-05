import { Text, View } from "react-native";
import { cn } from "@/lib/utils";

type StatTileProps = {
  label: string;
  value: string | number;
  caption?: string;
  className?: string;
  valueClassName?: string;
};

/** Small metric surface used for scanning student records at a glance. */
export function StatTile({
  label,
  value,
  caption,
  className,
  valueClassName,
}: StatTileProps) {
  return (
    <View className={cn("flex-1 rounded-2xl bg-secondary p-3", className)}>
      <Text className="text-[11px] font-semibold text-muted-foreground">
        {label}
      </Text>
      <Text
        className={cn(
          "mt-1 text-[22px] font-extrabold tracking-[-0.6px] text-foreground",
          valueClassName,
        )}
        numberOfLines={1}
      >
        {value}
      </Text>
      {caption ? (
        <Text
          className="mt-1 text-[11px] text-muted-foreground"
          numberOfLines={1}
        >
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
