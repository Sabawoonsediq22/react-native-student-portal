import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { useSignOut, useStudentMe } from "@/hooks/use-student";

/** First signed-in screen: profile summary plus sign out. */
export default function HomeScreen() {
  const { data, isPending, isError, refetch } = useStudentMe();
  const signOut = useSignOut();

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}>
          <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-primary">
            Student portal
          </Text>

          {isPending ? (
            <View className="mt-16 items-center">
              <ActivityIndicator />
              <Text className="mt-3 text-[13px] text-muted-foreground">
                Loading your profile…
              </Text>
            </View>
          ) : isError || !data ? (
            <View className="mt-16 items-center">
              <Text className="text-[15px] font-semibold text-foreground">
                Couldn't load your profile
              </Text>
              <View className="mt-4 w-full max-w-[280px]">
                <Button label="Try again" onPress={() => void refetch()} />
              </View>
            </View>
          ) : (
            <>
              <Text className="mt-2 text-[28px] font-extrabold tracking-[-0.8px] text-foreground">
                Hello, {data.student.name}
              </Text>
              <Text className="mt-1 text-[13px] text-muted-foreground">
                {data.student.studentId ?? "No student ID"}
              </Text>

              <View className="mt-7 rounded-3xl border border-border bg-card p-5">
                <Text className="text-[13px] font-bold text-foreground">
                  My classes
                </Text>
                {data.classes.length === 0 ? (
                  <Text className="mt-3 text-[12px] text-muted-foreground">
                    No classes yet.
                  </Text>
                ) : (
                  data.classes.map((item) => (
                    <Text
                      key={item.id}
                      className="mt-3 text-[13px] text-foreground"
                    >
                      • {item.name}
                    </Text>
                  ))
                )}
              </View>
            </>
          )}

          <View className="mt-auto pt-8">
            <Button
              label={signOut.isPending ? "Signing out…" : "Sign out"}
              loading={signOut.isPending}
              onPress={() => signOut.mutate()}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
