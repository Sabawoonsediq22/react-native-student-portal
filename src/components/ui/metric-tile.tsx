import { Text, View } from "react-native";
import { AppIcon, type IconName } from "@/components/ui/app-icon";
import { brandColors } from "@/theme";

type MetricTileProps = {
  label: string;
  value: string;
  icon?: IconName;
  color?: string;
};

export function MetricTile({
  label,
  value,
  icon,
  color = brandColors.primary,
}: MetricTileProps) {
  return (
    <View className="flex-1 rounded-xl border border-border bg-card p-3">
      <View className="flex-row items-center gap-1.5">
        {icon ? <AppIcon name={icon} size={14} color={color} /> : null}
        <Text className="text-[11px] text-muted-foreground">{label}</Text>
      </View>
      <Text className="mt-1 text-[18px] font-extrabold tracking-[-0.4px] text-foreground">
        {value}
      </Text>
    </View>
  );
}
