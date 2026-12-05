import { useRef } from "react";
import { Text, TextInput, View, type TextInputInstance } from "react-native";
import { FieldError } from "@/components/ui/field-error";
import { brandColors } from "@/theme";

const DEFAULT_LENGTH = 6;

type OtpInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Validation message; puts every slot into its error state. */
  error?: string;
  length?: number;
};

/**
 * Six single-digit boxes that feel like a native OTP field: auto-advance,
 * backspace to the previous box, full-code paste and SMS autofill support.
 */
export function OtpInput({
  label,
  value,
  onChange,
  error,
  length = DEFAULT_LENGTH,
}: OtpInputProps) {
  const inputs = useRef<(TextInputInstance | null)[]>([]);
  const digits = Array.from({ length }, (_, index) => value[index] ?? "");
  const borderClass = error ? "border-destructive" : "border-border";

  const handleChange = (text: string, index: number) => {
    // OTP fields must never accept letters or symbols.
    const cleaned = text.replace(/\D/g, "");

    if (!cleaned) {
      const next = digits.slice();
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    // A pasted/autofilled code fills all slots at once.
    if (cleaned.length > 1) {
      onChange(cleaned.slice(0, length));
      inputs.current[Math.min(cleaned.length, length) - 1]?.focus();
      return;
    }

    const next = digits.slice();
    next[index] = cleaned;
    onChange(next.join(""));

    if (index < length - 1) inputs.current[index + 1]?.focus();
  };

  const handleBackspace = (index: number) => {
    if (digits[index] || index === 0) return;

    // Empty box + backspace clears and returns to the previous one.
    const next = digits.slice();
    next[index - 1] = "";
    onChange(next.join(""));
    inputs.current[index - 1]?.focus();
  };

  return (
    <View>
      <Text className="mb-2 text-[13px] font-semibold text-foreground">
        {label}
      </Text>

      <View className="flex-row gap-2">
        {digits.map((digit, index) => (
          <View
            key={index}
            className={`h-14 min-w-0 flex-1 items-center justify-center rounded-xl border bg-card ${borderClass}`}
          >
            <TextInput
              ref={(node) => {
                inputs.current[index] = node;
              }}
              value={digit}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") handleBackspace(index);
              }}
              accessibilityLabel={`Digit ${index + 1} of ${length}`}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              maxLength={length}
              selectionColor={brandColors.primary}
              className="w-full text-center text-[22px] font-extrabold text-foreground"
            />
          </View>
        ))}
      </View>

      <FieldError message={error} />
    </View>
  );
}
