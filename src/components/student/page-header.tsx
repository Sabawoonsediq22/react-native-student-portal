import type { ReactNode } from "react";
import { Text, View } from "react-native";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
};

/** Shared heading treatment for the signed-in student experience. */
export function PageHeader({
  eyebrow = "Student space",
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <View className="mb-6 flex-row items-start gap-4">
      <View className="flex-1">
        <Text className="text-[11px] font-bold uppercase tracking-[1.4px] text-primary">
          {eyebrow}
        </Text>
        <Text className="mt-2 text-[30px] font-extrabold leading-[36px] tracking-[-1px] text-foreground">
          {title}
        </Text>
        <Text className="mt-1 text-body text-muted-foreground">
          {description}
        </Text>
      </View>
      {action ? <View className="pt-1">{action}</View> : null}
    </View>
  );
}
