import { Pressable, Text, View } from "react-native";
import { loginText } from "@/constants/auth";
import { floatingShadow } from "@/theme/shadows";

export type IdentityMethod = "email" | "studentId";

const TABS: Array<{ key: IdentityMethod; label: string }> = [
  { key: "email", label: loginText.tabs.email },
  { key: "studentId", label: loginText.tabs.studentId },
];

/** Segmented control that switches between the email and Student ID fields. */
export function IdentityTabs({
  value,
  onChange,
  disabled = false,
}: {
  value: IdentityMethod;
  onChange: (method: IdentityMethod) => void;
  disabled?: boolean;
}) {
  return (
    <View className="mb-5 flex-row rounded-2xl bg-secondary p-1" accessibilityRole="tablist">
      {TABS.map((tab) => {
        const selected = value === tab.key;

        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            disabled={disabled}
            onPress={() => onChange(tab.key)}
            className={`min-h-[38px] flex-1 items-center justify-center rounded-xl ${
              selected ? "bg-card" : ""
            }`}
            style={selected ? floatingShadow : undefined}
          >
            <Text
              className={`text-[13px] font-bold ${
                selected ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
