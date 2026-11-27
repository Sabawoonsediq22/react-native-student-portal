import { useCallback } from "react";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrandLockup } from "@/components/auth/brand-lockup";
import { LoginForm } from "@/components/auth/login-form";
import { loginText } from "@/constants/auth";
import {
  sendStudentCode as apiSendStudentCode,
  signInWithPassword as apiSignInWithPassword,
  verifyStudentCode as apiVerifyStudentCode,
} from "@/lib/api";
import { saveSession } from "@/lib/auth";
import type { StudentSession } from "@/types";

const styles = StyleSheet.create({
  keyboardView: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
});

/** Sign-in screen: brand header, welcome copy and the identity form. */
export default function LoginScreen() {
  const router = useRouter();

  // Persist the session before leaving the auth flow so data screens can read it.
  const finishSignIn = useCallback(
    async (session: StudentSession) => {
      await saveSession(session);
      router.replace("/home");
    },
    [router]
  );

  const sendCode = useCallback(async (email: string) => {
    await apiSendStudentCode(email);
  }, []);

  const verifyCode = useCallback(
    async (email: string, code: string) => {
      await finishSignIn(await apiVerifyStudentCode(email, code));
    },
    [finishSignIn]
  );

  const signInWithStudentId = useCallback(
    async (studentId: string, password: string) => {
      await finishSignIn(await apiSignInWithPassword(studentId, password));
    },
    [finishSignIn]
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="dark" />

      {/* One soft glow keeps the background calm. */}
      <View pointerEvents="none" className="absolute inset-0">
        <View className="absolute -right-24 -top-28 h-64 w-64 rounded-full bg-primary-soft opacity-60" />
      </View>

      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={8}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <BrandLockup />

            <View className="mt-10">
              <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-primary">
                {loginText.kicker}
              </Text>
              <Text className="mt-2 text-[28px] font-extrabold leading-[34px] tracking-[-0.8px] text-foreground">
                {loginText.heading}
              </Text>
              <Text className="mt-1 text-[13px] leading-[20px] text-muted-foreground">
                {loginText.description}
              </Text>
            </View>

            <View className="mt-7">
              <LoginForm
                sendCode={sendCode}
                verifyCode={verifyCode}
                signInWithStudentId={signInWithStudentId}
              />
            </View>

            <View className="mt-auto pt-6">
              <Text className="text-center text-[10px] font-medium text-muted-foreground">
                {loginText.footer}
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
