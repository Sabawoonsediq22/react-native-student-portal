import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";
import { TextField } from "@/components/ui/text-field";
import { loginText } from "@/constants/auth";
import { floatingShadow } from "@/theme/shadows";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

type Step = "identifier" | "otp";
type FieldErrors = { identifier?: string; code?: string };
type Notice = { kind: "error" | "info"; message: string };

type LoginFormProps = {
  /** Replace these stubs with the student-scoped OTP endpoints when ready. */
  sendCode: (identifier: string) => Promise<void>;
  verifyCode: (identifier: string, code: string) => Promise<void>;
};

/**
 * Two-step sign-in: student identifier, then a 6-digit one-time code.
 * Owns only local UI state; auth calls stay injectable from the screen.
 */
export function LoginForm({ sendCode, verifyCode }: LoginFormProps) {
  const [step, setStep] = useState<Step>("identifier");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const isOtpStep = step === "otp";

  // One timeout per tick keeps the resend countdown easy to clean up.
  useEffect(() => {
    if (secondsLeft === 0) return;
    const timeout = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timeout);
  }, [secondsLeft]);

  const handleSendCode = async () => {
    if (!identifier.trim()) {
      setErrors({ identifier: loginText.errors.identifierRequired });
      return;
    }

    setErrors({});
    setNotice(null);
    setIsSubmitting(true);
    try {
      await sendCode(identifier.trim());
      setStep("otp");
      setSecondsLeft(RESEND_SECONDS);
    } catch {
      setNotice({ kind: "error", message: loginText.errors.sendFailed });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify = async () => {
    if (code.length !== OTP_LENGTH) {
      setErrors({ code: loginText.errors.codeRequired });
      return;
    }

    setErrors({});
    setNotice(null);
    setIsSubmitting(true);
    try {
      await verifyCode(identifier.trim(), code);
    } catch {
      setNotice({ kind: "error", message: loginText.errors.verifyFailed });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || isSubmitting) return;

    setCode("");
    setErrors({});
    setNotice(null);
    setIsSubmitting(true);
    try {
      await sendCode(identifier.trim());
      setNotice({ kind: "info", message: loginText.codeSent });
      setSecondsLeft(RESEND_SECONDS);
    } catch {
      setNotice({ kind: "error", message: loginText.errors.sendFailed });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangeIdentifier = () => {
    setStep("identifier");
    setCode("");
    setErrors({});
    setNotice(null);
    setSecondsLeft(0);
  };

  return (
    <View
      className="w-full max-w-[440px] self-center rounded-3xl border border-border bg-card p-5"
      style={floatingShadow}
    >
      {/* Short step copy keeps context without crowding the form. */}
      <Text className="text-[18px] font-bold tracking-[-0.3px] text-foreground">
        {isOtpStep ? loginText.otpTitle : loginText.identifierTitle}
      </Text>
      <Text className="mb-4 mt-1 text-[12px] leading-[17px] text-muted-foreground">
        {isOtpStep
          ? loginText.otpDescription(identifier.trim())
          : loginText.identifierDescription}
      </Text>

      {isOtpStep ? (
        <>
          <OtpInput
            label={loginText.otpLabel}
            value={code}
            onChange={(text) => {
              setCode(text);
              setErrors({});
            }}
            error={errors.code}
          />
          {/* Only the two OTP controls remain visible on this step. */}
          <View className="mt-3 flex-row items-center justify-between">
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              disabled={isSubmitting}
              onPress={handleChangeIdentifier}
            >
              <Text className="text-[12px] font-semibold text-muted-foreground">
                {loginText.changeIdentifier}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              disabled={secondsLeft > 0 || isSubmitting}
              onPress={() => void handleResend()}
            >
              <Text
                className={`text-[12px] font-bold ${
                  secondsLeft > 0 ? "text-muted-foreground" : "text-primary"
                }`}
              >
                {secondsLeft > 0 ? loginText.resendIn(secondsLeft) : loginText.resendCode}
              </Text>
            </Pressable>
          </View>
        </>
      ) : (
        <TextField
          label={loginText.identifierLabel}
          placeholder={loginText.identifierPlaceholder}
          value={identifier}
          onChangeText={(text) => {
            setIdentifier(text);
            setErrors({});
          }}
          error={errors.identifier}
          autoCapitalize="none"
          autoComplete="username"
          textContentType="username"
          returnKeyType="send"
          onSubmitEditing={() => void handleSendCode()}
        />
      )}

      {notice ? (
        <View
          className={`mt-3 rounded-xl px-3 py-2 ${
            notice.kind === "error" ? "bg-destructive/10" : "bg-primary-soft"
          }`}
        >
          <Text
            className={`text-[12px] font-medium ${
              notice.kind === "error" ? "text-destructive" : "text-foreground"
            }`}
          >
            {notice.message}
          </Text>
        </View>
      ) : null}

      <View className="mt-5">
        <Button
          label={isOtpStep ? loginText.verify : loginText.sendCode}
          loading={isSubmitting}
          accessibilityHint={isOtpStep ? loginText.verifyHint : undefined}
          onPress={() => void (isOtpStep ? handleVerify() : handleSendCode())}
        />
      </View>
    </View>
  );
}
