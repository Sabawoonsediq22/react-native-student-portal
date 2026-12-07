import { Text } from "@/components/ui/text";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Option<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

/** Accessible, compact single-choice control built on Reusables tabs. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  return (
    <Tabs
      value={value}
      onValueChange={(nextValue) => onChange(nextValue as T)}
      accessibilityLabel={accessibilityLabel}
      className="w-full"
    >
      <TabsList className="h-auto w-full flex-row rounded-2xl bg-secondary p-1.5">
        {options.map((option) => (
          <TabsTrigger
            key={option.value}
            value={option.value}
            accessibilityLabel={option.label}
            accessibilityState={{ selected: value === option.value }}
            className={`min-h-11 flex-1 rounded-xl border px-2.5 py-2 shadow-none ${
              value === option.value
                ? "border-border/60 bg-card shadow-sm shadow-black/10"
                : "border-transparent bg-transparent"
            }`}
          >
            <Text
              className={`text-caption ${
                value === option.value
                  ? "font-bold text-primary"
                  : "text-muted-foreground"
              }`}
            >
              {option.label}
            </Text>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
