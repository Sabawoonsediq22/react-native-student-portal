import { StatusBar } from "expo-status-bar";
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

const styles = StyleSheet.create({
  keyboardView: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
});

// TODO: POST to the student-scoped auth endpoints once they exist.
const sendCode = async (_email: string) => {
  // Intentionally UI-only until the student auth contract is defined.
};
const verifyCode = async (_email: string, _code: string) => {
  // Intentionally UI-only until the student auth contract is defined.
};
const signInWithStudentId = async (_studentId: string) => {
  // Intentionally UI-only until the student auth contract is defined.
};

/** Sign-in screen: brand header, welcome copy and the identity form. */
export default function LoginScreen() {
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
