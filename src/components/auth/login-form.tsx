import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
  IdentityTabs,
  type IdentityMethod,
} from "@/components/auth/identity-tabs";
import { AppIcon } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";
import { TextField } from "@/components/ui/text-field";
import { loginText } from "@/constants/auth";
import { ApiError } from "@/lib/api";
import { brandColors } from "@/theme";
import { floatingShadow } from "@/theme/shadows";

const OTP_LENGTH = 6;
// Matches RESEND_COOLDOWN_SECONDS on the web API.
const RESEND_SECONDS = 60;
// Client-side check only; the server remains the source of truth.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Step = "identifier" | "otp";
type FieldErrors = {
  email?: string;
  studentId?: string;
  password?: string;
  code?: string;
};
type Notice = { kind: "error" | "info"; message: string };

/** Show the server's reason when we have one, otherwise a useful fallback. */
function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (
    error instanceof TypeError ||
    (error instanceof Error && /network request failed/i.test(error.message))
  ) {
    return loginText.errors.networkFailed;
  }
  if (__DEV__) {
    const detail = error instanceof Error ? error.message : String(error);
    return `${fallback} (${detail})`;
  }
  return fallback;
}

type LoginFormProps = {
  sendCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  signInWithStudentId: (studentId: string, password: string) => Promise<void>;
};

/**
 * Sign-in form with two identity methods. Only email can receive an OTP, so
 * the code step is unreachable from the Student ID tab.
 */
export function LoginForm({
  sendCode,
  verifyCode,
  signInWithStudentId,
}: LoginFormProps) {
  const [method, setMethod] = useState<IdentityMethod>("email");
  const [step, setStep] = useState<Step>("identifier");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // OTP belongs to email only; switching methods always returns to one field.
  const isOtpStep = method === "email" && step === "otp";
  const buttonLabel =
    isOtpStep || method === "studentId" ? loginText.signIn : loginText.sendCode;

  // One timeout per tick keeps the resend countdown easy to clean up.
  useEffect(() => {
    if (secondsLeft === 0) return;
    const timeout = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timeout);
  }, [secondsLeft]);

  const handleSendCode = async () => {
    const value = email.trim();
    if (!value) {
      setErrors({ email: loginText.errors.emailRequired });
      return;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setErrors({ email: loginText.errors.emailInvalid });
      return;
    }

    setErrors({});
    setNotice(null);
    setIsSubmitting(true);
    try {
      await sendCode(value);
      setStep("otp");
      setSecondsLeft(RESEND_SECONDS);
    } catch (error) {
      setNotice({
        kind: "error",
        message: errorMessage(error, loginText.errors.sendFailed),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStudentIdSignIn = async () => {
    const value = studentId.trim();
    const nextErrors: FieldErrors = {};
    if (!value) nextErrors.studentId = loginText.errors.studentIdRequired;
    if (!password) nextErrors.password = loginText.errors.passwordRequired;
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setNotice(null);
    setIsSubmitting(true);
    try {
      await signInWithStudentId(value, password);
    } catch (error) {
      setNotice({
        kind: "error",
        message: errorMessage(error, loginText.errors.signInFailed),
      });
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
      await verifyCode(email.trim(), code);
    } catch (error) {
      setNotice({
        kind: "error",
        message: errorMessage(error, loginText.errors.verifyFailed),
      });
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
      await sendCode(email.trim());
      setNotice({ kind: "info", message: loginText.codeSent });
      setSecondsLeft(RESEND_SECONDS);
    } catch (error) {
      setNotice({
        kind: "error",
        message: errorMessage(error, loginText.errors.sendFailed),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Switching tabs clears the code and any stale state from the other method.
  const handleChangeMethod = (next: IdentityMethod) => {
    if (next === method) return;
    setMethod(next);
    setStep("identifier");
    setCode("");
    setPassword("");
    setShowPassword(false);
    setErrors({});
    setNotice(null);
    setSecondsLeft(0);
  };

  const handleChangeEmail = () => {
    setStep("identifier");
    setCode("");
    setErrors({});
    setNotice(null);
    setSecondsLeft(0);
  };

  const handleSubmit = () => {
    if (isOtpStep) void handleVerify();
    else if (method === "email") void handleSendCode();
    else void handleStudentIdSignIn();
  };

  return (
    <View
      className="w-full max-w-[440px] self-center rounded-3xl border border-border bg-card p-5"
      style={floatingShadow}
    >
      <IdentityTabs
        value={method}
        onChange={handleChangeMethod}
        disabled={isSubmitting}
      />

      {/* Short step copy keeps context without crowding the form. */}
      <Text className="text-[18px] font-bold tracking-[-0.3px] text-foreground">
        {isOtpStep
          ? loginText.otpTitle
          : method === "email"
            ? loginText.emailTitle
            : loginText.studentIdTitle}
      </Text>
      <Text className="mb-4 mt-1 text-[12px] leading-[17px] text-muted-foreground">
        {isOtpStep
          ? loginText.otpDescription(email.trim())
          : method === "email"
            ? loginText.emailDescription
            : loginText.studentIdDescription}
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
              onPress={handleChangeEmail}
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
                {secondsLeft > 0
                  ? loginText.resendIn(secondsLeft)
                  : loginText.resendCode}
              </Text>
            </Pressable>
          </View>
        </>
      ) : method === "email" ? (
        <TextField
          label={loginText.emailLabel}
          placeholder={loginText.emailPlaceholder}
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setErrors({});
          }}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={handleSubmit}
        />
      ) : (
        <View className="gap-4">
          <TextField
            label={loginText.studentIdLabel}
            placeholder={loginText.studentIdPlaceholder}
            value={studentId}
            onChangeText={(text) => {
              setStudentId(text);
              setErrors({});
            }}
            error={errors.studentId}
            autoCapitalize="none"
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
          />
          <TextField
            label={loginText.passwordLabel}
            placeholder={loginText.passwordPlaceholder}
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setErrors({});
            }}
            error={errors.password}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={handleSubmit}
            rightAccessory={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? loginText.hidePassword : loginText.showPassword
                }
                hitSlop={8}
                onPress={() => setShowPassword((visible) => !visible)}
                className="h-10 w-10 items-center justify-center rounded-full"
              >
                <AppIcon
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color={brandColors.mutedForeground}
                />
              </Pressable>
            }
          />
        </View>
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
          label={buttonLabel}
          loading={isSubmitting}
          accessibilityHint={isOtpStep ? loginText.verifyHint : undefined}
          onPress={handleSubmit}
        />
      </View>
    </View>
  );
}
