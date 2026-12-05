import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text as ReusableText } from "@/components/ui/text";
import { loginText } from "@/constants/auth";
import { floatingShadow } from "@/theme/shadows";

export type IdentityMethod = "email" | "studentId";

const TABS: { key: IdentityMethod; label: string }[] = [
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
    <Tabs
      value={value}
      onValueChange={(nextValue) => onChange(nextValue as IdentityMethod)}
      className="mb-5"
    >
      <TabsList
        accessibilityLabel="Sign-in method"
        className="h-auto w-full flex-row rounded-2xl bg-secondary p-1"
      >
        {TABS.map((tab) => {
          const selected = value === tab.key;
          return (
            <TabsTrigger
              key={tab.key}
              value={tab.key}
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              disabled={disabled}
              className={`min-h-[38px] flex-1 rounded-xl border-0 px-2 py-2 ${
                selected ? "bg-card" : "bg-transparent"
              }`}
              style={selected ? floatingShadow : undefined}
            >
              <ReusableText
                className={`text-[13px] font-bold ${
                  selected ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {tab.label}
              </ReusableText>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
