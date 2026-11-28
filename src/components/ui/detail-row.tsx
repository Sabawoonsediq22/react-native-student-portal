import { Text, View } from "react-native";

type DetailRowProps = {
  label: string;
  value: string;
  emphasize?: boolean;
};

export function DetailRow({ label, value, emphasize = false }: DetailRowProps) {
  return (
    <View className="flex-row items-center justify-between gap-4 border-b border-border py-3 last:border-b-0">
      <Text className="flex-1 text-[13px] text-muted-foreground">{label}</Text>
      <Text
        className={`max-w-[60%] text-right text-[13px] ${
          emphasize ? "font-bold text-foreground" : "text-foreground"
        }`}
      >
        {value}
      </Text>
    </View>
  );
}
