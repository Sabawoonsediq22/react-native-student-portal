import { useCallback } from "react";
import { StatusBar } from "expo-status-bar";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import {
  Image,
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
import { images } from "@/constants/images";
import {
  ApiError,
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
  const queryClient = useQueryClient();

  // Persist the session before leaving the auth flow so data screens can read it.
  const finishSignIn = useCallback(
    async (session: StudentSession) => {
      try {
        await saveSession(session);
      } catch {
        throw new ApiError("Could not save the session on this device", 0);
      }
      // A different student must never inherit the previous student's cache.
      queryClient.clear();
      router.replace("/");
    },
    [queryClient, router]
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

      {/* One soft glow and a faint sign-in illustration keep the background calm. */}
      <View pointerEvents="none" className="absolute inset-0">
        <View className="absolute -right-24 -top-28 h-64 w-64 rounded-full bg-primary-soft opacity-60" />
        <Image
          source={images.loginSecureAccess}
          style={{ width: 132, height: 132, opacity: 0.16 }}
          resizeMode="contain"
          accessible={false}
          className="absolute -right-4 top-14"
        />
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
