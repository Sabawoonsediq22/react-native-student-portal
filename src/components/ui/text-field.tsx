import { useState } from "react";
import { Text, TextInput, View, type TextInputProps } from "react-native";
import { FieldError } from "@/components/ui/field-error";
import { brandColors } from "@/theme";

type TextFieldProps = TextInputProps & {
  /** Label shown above the field and read by assistive tech. */
  label: string;
  /** Inline validation message; switches the field to its error style. */
  error?: string;
};

/**
 * Labelled text input with focus and error states. Input props pass through
 * so keyboard type, autocomplete and submit behaviour stay fully native.
 */
export function TextField({
  label,
  error,
  onFocus,
  onBlur,
  accessibilityHint,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);

  // Focus colour follows the error first, then the focused/neutral state.
  const borderClass = hasError
    ? "border-destructive"
    : focused
      ? "border-primary"
      : "border-border";

  return (
    <View>
      <Text className="mb-2 text-[13px] font-semibold text-foreground">{label}</Text>

      <View
        className={`min-h-[54px] flex-row items-center rounded-2xl border bg-card px-4 ${borderClass}`}
      >
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          accessibilityHint={error ?? accessibilityHint}
          placeholderTextColor={brandColors.inputPlaceholder}
          cursorColor={brandColors.primary}
          className="min-w-0 flex-1 py-3.5 text-[16px] text-foreground"
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
      </View>

      <FieldError message={error} />
    </View>
  );
}
