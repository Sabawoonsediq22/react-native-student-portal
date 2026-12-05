import { Text } from "@/components/ui/text";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Option<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

/** Accessible single-choice filter built on React Native Reusables tabs. */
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
      <TabsList className="h-auto w-full flex-row rounded-full bg-secondary p-1">
        {options.map((option) => (
          <TabsTrigger
            key={option.value}
            value={option.value}
            accessibilityLabel={option.label}
            accessibilityState={{ selected: value === option.value }}
            className={`min-h-10 flex-1 rounded-full border-0 px-2 py-2 shadow-none ${
              value === option.value ? "bg-primary" : "bg-transparent"
            }`}
          >
            <Text
              className={`text-caption font-bold ${
                value === option.value
                  ? "text-on-primary"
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
