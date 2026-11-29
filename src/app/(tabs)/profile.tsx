import { useCallback } from "react";
import { Alert, Text, View } from "react-native";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DetailRow } from "@/components/ui/detail-row";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SectionHeader } from "@/components/ui/section-header";
import { ErrorState, InlineError, LoadingState } from "@/components/ui/state-views";
import { useSignOut } from "@/hooks/use-student";
import { useStudentMe } from "@/hooks/use-student-data";

const NOT_PROVIDED = "Not provided";

function displayValue(value: string | null | undefined): string {
  if (!value || value.trim().length === 0) return NOT_PROVIDED;
  return value.trim();
}

function titleCase(value: string): string {
  if (value === NOT_PROVIDED) return value;
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export default function ProfileScreen() {
  const query = useStudentMe();
  const signOut = useSignOut();

  const confirmSignOut = useCallback(() => {
    Alert.alert(
      "Sign out?",
      "You will need to sign in again to view your records.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out",
          style: "destructive",
          onPress: () => signOut.mutate(),
        },
      ]
    );
  }, [signOut]);

  const student = query.data?.student;
  const classes = query.data?.classes ?? [];

  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => {
        void query.refetch();
      }}
    >
      <ScreenHeader
        title="Profile"
        description="Your account and enrollment"
        action={<NotificationBell />}
      />

      {query.isPending ? (
        <LoadingState label="Loading your profile…" />
      ) : query.isError && !student ? (
        <ErrorState
          title="Couldn't load your profile"
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : student ? (
        <>
          {query.isError ? (
            <View className="mb-4">
              <InlineError
                message="Showing your last saved profile. Refresh to try again."
                onRetry={() => {
                  void query.refetch();
                }}
              />
            </View>
          ) : null}

          <Card>
            <View className="flex-row items-center gap-4">
              <Avatar uri={student.avatar} name={student.name} size={80} />
              <View className="flex-1">
                <Text className="text-[18px] font-extrabold leading-[24px] text-foreground">
                  {student.name}
                </Text>
                <Text className="mt-1 text-[12px] text-muted-foreground">
                  {displayValue(student.studentId)}
                </Text>
                <View className="mt-2">
                  <Badge
                    label={`${classes.length} ${classes.length === 1 ? "class" : "classes"}`}
                    tone="primary"
                  />
                </View>
              </View>
            </View>
          </Card>

          <View className="mt-6">
            <SectionHeader title="Personal" />
            <Card className="py-1">
              <DetailRow label="Full name" value={displayValue(student.name)} />
              <DetailRow
                label="Father's name"
                value={displayValue(student.fatherName)}
              />
              <DetailRow
                label="Gender"
                value={titleCase(displayValue(student.gender))}
              />
            </Card>
          </View>

          <View className="mt-5">
            <SectionHeader title="Contact" />
            <Card className="py-1">
              <DetailRow label="Email" value={displayValue(student.email)} />
              <DetailRow label="Phone" value={displayValue(student.phone)} />
            </Card>
          </View>

          <View className="mt-5">
            <SectionHeader title="Enrollment" />
            <Card className="py-1">
              {classes.length === 0 ? (
                <Text className="py-4 text-[13px] text-muted-foreground">
                  No classes assigned yet.
                </Text>
              ) : (
                classes.map((item) => (
                  <DetailRow key={item.id} label="Class" value={item.name} />
                ))
              )}
            </Card>
          </View>

          <View className="mt-5">
            <SectionHeader title="About" />
            <Card className="py-1">
              <DetailRow label="App" value="Attendly Student Portal" />
              <DetailRow label="Version" value="1.0" />
            </Card>
          </View>

          <View className="mt-6">
            <Button
              label={signOut.isPending ? "Signing out…" : "Sign out"}
              loading={signOut.isPending}
              onPress={confirmSignOut}
              withArrow={false}
            />
          </View>
        </>
      ) : null}
    </Screen>
  );
}
