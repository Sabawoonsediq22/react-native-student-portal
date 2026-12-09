import { useState } from "react";
import { Pressable, View, type TextInputProps } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { Input } from "@/components/ui/input";
import { brandColors } from "@/theme";

type SearchFieldProps = Omit<TextInputProps, "value" | "onChangeText"> & {
  value: string;
  onChangeText: (text: string) => void;
};

/**
 * Compact search input with a leading icon and an inline clear action.
 * Matches the focus treatment used by TextField so forms stay consistent.
 */
export function SearchField({
  value,
  onChangeText,
  placeholder = "Search",
  accessibilityLabel,
  onFocus,
  onBlur,
  ...inputProps
}: SearchFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View
      className={`min-h-[52px] flex-row items-center gap-2 rounded-2xl border bg-card px-3.5 ${
        focused ? "border-primary" : "border-border"
      }`}
    >
      <AppIcon name="search" size={18} color={brandColors.mutedForeground} />
      <Input
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        accessibilityLabel={accessibilityLabel ?? placeholder}
        placeholder={placeholder}
        placeholderTextColor={brandColors.inputPlaceholder}
        cursorColor={brandColors.primary}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        className="h-auto min-h-[52px] min-w-0 flex-1 border-0 bg-transparent px-0 py-3 text-input text-foreground shadow-none sm:h-auto"
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          onPress={() => onChangeText("")}
          className="h-8 w-8 items-center justify-center rounded-full"
        >
          <AppIcon name="close" size={16} color={brandColors.mutedForeground} />
        </Pressable>
      ) : null}
    </View>
  );
}
