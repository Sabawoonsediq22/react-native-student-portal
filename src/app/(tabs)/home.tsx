import { useCallback, useMemo } from "react";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { AppIcon, type IconName } from "@/components/ui/app-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Screen } from "@/components/ui/screen";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { Text as UiText } from "@/components/ui/text";
import { StatTile } from "@/components/student/stat-tile";
import { images } from "@/constants/images";
import {
  useStudentAttendance,
  useStudentExams,
  useStudentFees,
  useStudentMe,
} from "@/hooks/use-student-data";
import { examResultDisplay } from "@/lib/status";
import {
  computeAttendanceSummary,
  computeFeeSummary,
  formatDateRange,
  formatMoney,
  getGreeting,
  getInitials,
  getMonthRange,
  matchesExamFilter,
} from "@/lib/utils";

const destinations: {
  label: string;
  icon: IconName;
  href: "/attendance" | "/exams" | "/fees";
}[] = [
  { label: "Attendance", icon: "calendar", href: "/attendance" },
  { label: "Exams", icon: "exams", href: "/exams" },
  { label: "Fees", icon: "fees", href: "/fees" },
];

export default function HomeScreen() {
  const router = useRouter();
  const range = useMemo(() => getMonthRange(), []);
  const me = useStudentMe();
  const attendance = useStudentAttendance(range);
  const exams = useStudentExams();
  const fees = useStudentFees();
  const loading =
    me.isPending || attendance.isPending || exams.isPending || fees.isPending;
  const fetching =
    me.isFetching ||
    attendance.isFetching ||
    exams.isFetching ||
    fees.isFetching;
  const error = me.error ?? attendance.error ?? exams.error ?? fees.error;
  const hasData = Boolean(
    me.data || attendance.data || exams.data || fees.data,
  );
  const attendanceSummary = useMemo(
    () => computeAttendanceSummary(attendance.data ?? []),
    [attendance.data],
  );
  const feeSummary = useMemo(
    () => computeFeeSummary(fees.data ?? []),
    [fees.data],
  );
  const nextExam = useMemo(
    () =>
      (exams.data ?? [])
        .filter((exam) => matchesExamFilter(exam, "upcoming"))
        .sort((first, second) =>
          first.startDate.localeCompare(second.startDate),
        )[0],
    [exams.data],
  );
  const refresh = useCallback(
    () =>
      Promise.all([
        me.refetch(),
        attendance.refetch(),
        exams.refetch(),
        fees.refetch(),
      ]),
    [attendance, exams, fees, me],
  );
  const student = me.data?.student;
  const firstName = student?.name.trim().split(/\s+/)[0] ?? "Student";
  if (error && !hasData)
    return (
      <Screen refreshing={fetching} onRefresh={() => void refresh()}>
        <ErrorState
          title="Couldn't load your dashboard"
          onRetry={() => void refresh()}
        />
      </Screen>
    );
  return (
    <Screen refreshing={fetching} onRefresh={() => void refresh()}>
      <View className="mb-6 flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => router.push("/profile")}
        >
          <Avatar
            alt={`${student?.name ?? "Student"} profile photo`}
            className="h-12 w-12 bg-primary-soft"
          >
            {student?.avatar ? (
              <AvatarImage source={{ uri: student.avatar }} />
            ) : null}
            <AvatarFallback className="bg-primary-soft">
              <UiText className="text-sm font-bold text-primary">
                {getInitials(student?.name ?? "Student")}
              </UiText>
            </AvatarFallback>
          </Avatar>
        </Pressable>
        <View className="flex-1">
          <Text className="text-[11px] font-bold uppercase tracking-[1.1px] text-primary">
            {getGreeting()}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push("/profile")}
            className="self-start"
          >
            <Text className="mt-1 text-[25px] font-extrabold leading-[30px] tracking-[-.8px] text-foreground">
              {firstName}
            </Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open notifications"
          onPress={() => router.push("/notifications")}
          className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card"
        >
          <AppIcon name="bell" size={20} color="#212121" />
        </Pressable>
      </View>
      {error && hasData ? (
        <View className="mb-4">
          <InlineError
            message="Some information may be out of date."
            onRetry={() => void refresh()}
          />
        </View>
      ) : null}
      {loading ? (
        <LoadingState label="Loading your dashboard..." />
      ) : (
        <>
          <Card className="bg-primary">
            <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-on-primary opacity-80">
              This month
            </Text>
            <View className="mt-2 flex-row items-end justify-between">
              <View>
                <Text className="text-[42px] font-extrabold leading-[48px] tracking-[-1.5px] text-on-primary">
                  {attendanceSummary.percent}%
                </Text>
                <Text className="mt-1 text-caption text-on-primary opacity-90">
                  Attendance rate
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View attendance"
                onPress={() => router.push("/attendance")}
                className="rounded-full bg-card px-4 py-2"
              >
                <Text className="text-caption font-bold text-primary">
                  View details
                </Text>
              </Pressable>
            </View>
            <Progress
              value={attendanceSummary.percent}
              className="mt-5 h-2 bg-card/30"
              indicatorClassName="bg-card"
            />
          </Card>
          <View className="my-6 flex-row gap-3">
            <StatTile label="Present" value={attendanceSummary.present} />
            <StatTile
              label="Due"
              value={formatMoney(feeSummary.outstanding)}
              valueClassName={
                feeSummary.outstanding ? "text-destructive" : "text-success"
              }
            />
            <StatTile label="Exams" value={exams.data?.length ?? 0} />
          </View>
          <Text className="mb-3 text-subtitle text-foreground">Explore</Text>
          <View className="mb-6 flex-row gap-3">
            {destinations.map((destination) => (
              <Pressable
                key={destination.label}
                accessibilityRole="button"
                accessibilityLabel={`Open ${destination.label}`}
                onPress={() => router.push(destination.href)}
                className="min-h-[96px] flex-1 rounded-2xl border border-border bg-card p-3"
              >
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-secondary">
                  <AppIcon name={destination.icon} size={18} color="#039FA8" />
                </View>
                <Text className="mt-3 text-caption font-bold text-foreground">
                  {destination.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-subtitle text-foreground">Next exam</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="See all exams"
              hitSlop={8}
              onPress={() => router.push("/exams")}
            >
              <Text className="text-caption font-bold text-primary">
                See all
              </Text>
            </Pressable>
          </View>
          {nextExam ? (
            <Card
              onPress={() =>
                router.push({
                  pathname: "/exam-detail/[id]",
                  params: { id: nextExam.examId },
                })
              }
              accessibilityLabel={`Open ${nextExam.title}`}
            >
              <View className="flex-row items-start gap-3">
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-secondary">
                  <AppIcon name="exams" size={20} color="#039FA8" />
                </View>
                <View className="flex-1">
                  <View className="flex-row gap-2">
                    <Text className="flex-1 text-body font-bold text-foreground">
                      {nextExam.title}
                    </Text>
                    <Badge
                      label={examResultDisplay(nextExam).label}
                      tone={examResultDisplay(nextExam).tone}
                    />
                  </View>
                  <Text className="mt-1 text-caption text-muted-foreground">
                    {formatDateRange(nextExam.startDate, nextExam.endDate)}
                  </Text>
                </View>
              </View>
            </Card>
          ) : (
            <EmptyState
              image={images.updatesIllustration}
              title="No upcoming exams"
              description="Your next scheduled exam will appear here."
            />
          )}
        </>
      )}
    </Screen>
  );
}
