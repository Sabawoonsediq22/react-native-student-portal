import { Text, View } from "react-native";

/** Inline validation message shared by the text and OTP fields. */
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <View className="mt-1.5 flex-row items-center gap-1.5">
      {/* Small dot keeps the message scannable without an icon library. */}
      <View className="h-1.5 w-1.5 rounded-full bg-destructive" />
      <Text className="text-[12px] font-medium text-destructive">
        {message}
      </Text>
    </View>
  );
}
