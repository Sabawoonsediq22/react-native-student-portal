import { useCallback } from "react";
import { Alert, Text, View } from "react-native";
import { AppIcon, type IconName } from "@/components/ui/app-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import {
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { Text as UiText } from "@/components/ui/text";
import { PageHeader } from "@/components/student/page-header";
import { useSignOut } from "@/hooks/use-student";
import { useStudentMe } from "@/hooks/use-student-data";
import { getInitials } from "@/lib/utils";

const valueOf = (value: string | null | undefined) =>
  value?.trim() || "Not provided";

export default function ProfileScreen() {
  const query = useStudentMe();
  const signOut = useSignOut();
  const confirmSignOut = useCallback(
    () =>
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
        ],
      ),
    [signOut],
  );
  const student = query.data?.student;
  const classes = query.data?.classes ?? [];
  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <PageHeader
        title="Profile"
        description="Your account and enrollment details."
      />
      {query.isPending ? (
        <LoadingState label="Loading your profile..." />
      ) : null}
      {query.isError && !student ? (
        <ErrorState
          title="Couldn't load your profile"
          onRetry={() => void query.refetch()}
        />
      ) : null}
      {student ? (
        <>
          {query.isError ? (
            <View className="mb-4">
              <InlineError
                message="Showing your last saved profile."
                onRetry={() => void query.refetch()}
              />
            </View>
          ) : null}
          <Card className="bg-primary">
            <View className="flex-row items-center gap-4">
              <Avatar
                alt={`${student.name} profile photo`}
                className="h-20 w-20 border-2 border-card/30 bg-card/20"
              >
                {student.avatar ? (
                  <AvatarImage source={{ uri: student.avatar }} />
                ) : null}
                <AvatarFallback className="bg-card/20">
                  <UiText className="text-[22px] font-extrabold text-on-primary">
                    {getInitials(student.name)}
                  </UiText>
                </AvatarFallback>
              </Avatar>
              <View className="flex-1">
                <Text className="text-[22px] font-extrabold leading-[28px] text-on-primary">
                  {student.name}
                </Text>
                <Text className="mt-1 text-caption text-on-primary opacity-80">
                  {valueOf(student.studentId)}
                </Text>
                <Text className="mt-3 text-[11px] font-bold uppercase tracking-[1px] text-on-primary opacity-80">
                  {classes.length} enrolled{" "}
                  {classes.length === 1 ? "class" : "classes"}
                </Text>
              </View>
            </View>
          </Card>
          <View className="mt-6">
          <ProfileSection
            title="Personal"
            icon="person"
            rows={[
              ["Full name", valueOf(student.name)],
              ["Father's name", valueOf(student.fatherName)],
              ["Gender", valueOf(student.gender)],
            ]}
          />
          <ProfileSection
            title="Contact"
            icon="mail"
            rows={[
              ["Email", valueOf(student.email)],
              ["Phone", valueOf(student.phone)],
            ]}
          />
          <ProfileSection
            title="Enrollment"
            icon="school"
            rows={
              classes.length
                ? classes.map((item) => ["Class", item.name])
                : [["Classes", "No classes assigned yet"]]
            }
          />
          </View>
          <View className="mt-2">
            <Button
              label={signOut.isPending ? "Signing out..." : "Sign out"}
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

function ProfileSection({
  title,
  icon,
  rows,
}: {
  title: string;
  icon: IconName;
  rows: string[][];
}) {
  return (
    <View className="mb-5">
      <View className="mb-2 flex-row items-center gap-2">
        <AppIcon name={icon} size={16} color="#039FA8" />
        <Text className="text-[12px] font-bold text-foreground">{title}</Text>
      </View>
      <Card className="py-1">
        {rows.map(([label, value], index) => (
          <View
            key={`${label}-${index}`}
            className={`flex-row items-start justify-between gap-6 py-3 ${index > 0 ? "border-t border-border" : ""}`}
          >
            <Text className="text-caption text-muted-foreground">{label}</Text>
            <Text className="max-w-[58%] text-right text-caption font-semibold text-foreground">
              {value}
            </Text>
          </View>
        ))}
      </Card>
    </View>
  );
}
