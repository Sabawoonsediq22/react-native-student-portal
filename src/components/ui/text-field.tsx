import { useState, type ReactNode } from "react";
import { Text, View, type TextInputProps } from "react-native";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { brandColors } from "@/theme";

type TextFieldProps = TextInputProps & {
  /** Label shown above the field and read by assistive tech. */
  label: string;
  /** Inline validation message; switches the field to its error style. */
  error?: string;
  /** Optional control rendered inside the field, e.g. a password visibility toggle. */
  rightAccessory?: ReactNode;
};

/**
 * Labelled text input with focus and error states. Input props pass through
 * so keyboard type, autocomplete and submit behaviour stay fully native.
 */
export function TextField({
  label,
  error,
  rightAccessory,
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
      <Text className="mb-2 text-[13px] font-semibold text-foreground">
        {label}
      </Text>

      <View
        className={`min-h-[54px] flex-row items-center rounded-2xl border bg-card px-4 ${borderClass}`}
      >
        <Input
          {...inputProps}
          accessibilityLabel={label}
          accessibilityHint={error ?? accessibilityHint}
          placeholderTextColor={brandColors.inputPlaceholder}
          cursorColor={brandColors.primary}
          className="h-auto min-h-[54px] min-w-0 flex-1 border-0 bg-transparent px-0 py-3.5 text-input text-foreground shadow-none sm:h-auto"
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        {rightAccessory ? (
          <View className="ml-2 items-center justify-center">
            {rightAccessory}
          </View>
        ) : null}
      </View>

      <FieldError message={error} />
    </View>
  );
}
