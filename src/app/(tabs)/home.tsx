import { useCallback, useMemo } from "react";
import { useRouter } from "expo-router";
import { Image, Text, View } from "react-native";
import { ActionTile } from "@/components/ui/action-tile";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { HeroCard } from "@/components/ui/hero-card";
import { IconChip } from "@/components/ui/icon-chip";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Screen } from "@/components/ui/screen";
import { SectionHeader } from "@/components/ui/section-header";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { images } from "@/constants/images";
import {
  useStudentAttendance,
  useStudentExams,
  useStudentFees,
  useStudentMe,
} from "@/hooks/use-student-data";
import { attendanceStatusDisplay, examResultDisplay } from "@/lib/status";
import {
  computeAttendanceSummary,
  computeFeeSummary,
  formatDate,
  formatDateRange,
  formatMoney,
  getGreeting,
  getMonthRange,
  matchesExamFilter,
  parseDecimalToCents,
  toIsoDate,
} from "@/lib/utils";

type ActivityItem = {
  id: string;
  title: string;
  caption: string;
  date: string;
  label: string;
  tone: BadgeTone;
  icon: "checkmark-circle" | "close-circle-outline" | "time-outline" | "wallet-outline";
};

/** Signed-in student's daily command center. */
export default function HomeScreen() {
  const router = useRouter();
  const today = useMemo(() => toIsoDate(new Date()), []);
  const monthRange = useMemo(() => getMonthRange(), []);

  const profileQuery = useStudentMe();
  const attendanceQuery = useStudentAttendance(monthRange);
  const examsQuery = useStudentExams();
  const feesQuery = useStudentFees();

  const isLoading =
    profileQuery.isPending ||
    attendanceQuery.isPending ||
    examsQuery.isPending ||
    feesQuery.isPending;
  const isFetching =
    profileQuery.isFetching ||
    attendanceQuery.isFetching ||
    examsQuery.isFetching ||
    feesQuery.isFetching;

  const error =
    profileQuery.error ??
    attendanceQuery.error ??
    examsQuery.error ??
    feesQuery.error;

  const hasData = Boolean(
    profileQuery.data ||
      attendanceQuery.data ||
      examsQuery.data ||
      feesQuery.data
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      profileQuery.refetch(),
      attendanceQuery.refetch(),
      examsQuery.refetch(),
      feesQuery.refetch(),
    ]);
  }, [profileQuery, attendanceQuery, examsQuery, feesQuery]);

  const attendanceSummary = useMemo(
    () => computeAttendanceSummary(attendanceQuery.data ?? []),
    [attendanceQuery.data]
  );
  const feeSummary = useMemo(
    () => computeFeeSummary(feesQuery.data ?? []),
    [feesQuery.data]
  );
  const nextExam = useMemo(
    () =>
      (examsQuery.data ?? [])
        .filter((item) => matchesExamFilter(item, "upcoming"))
        .sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ?? null,
    [examsQuery.data]
  );
  const recentActivity = useMemo<ActivityItem[]>(() => {
    const attendanceItems: ActivityItem[] = (attendanceQuery.data ?? [])
      .slice(0, 2)
      .map((row) => {
        const status = attendanceStatusDisplay(row.status);
        return {
          id: `attendance-${row.id}`,
          title: "Attendance",
          caption: `${row.className} · ${formatDate(row.date, "short")}`,
          date: row.date,
          label: status.label,
          tone: status.tone,
          icon:
            row.status === "present"
              ? "checkmark-circle"
              : row.status === "absent"
                ? "close-circle-outline"
                : row.status === "late"
                  ? "time-outline"
                  : "time-outline",
        };
      });

    const paymentItems: ActivityItem[] = (feesQuery.data ?? [])
      .filter((row) => row.paymentDate && Number(row.feePaid) > 0)
      .slice(0, 2)
      .map((row) => ({
        id: `fee-${row.id}`,
        title: "Fee payment",
        caption: `${row.className} · ${formatMoney(
          parseDecimalToCents(row.feePaid)
        )}`,
        date: row.paymentDate as string,
        label: "Paid",
        tone: "success" as const,
        icon: "wallet-outline" as const,
      }));

    return [...attendanceItems, ...paymentItems]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3);
  }, [attendanceQuery.data, feesQuery.data]);

  const firstName = (profileQuery.data?.student.name ?? "Student").split(/\s+/)[0];
  const greeting = `${getGreeting()}, ${firstName}`;
  const resultBadge = nextExam ? examResultDisplay(nextExam) : null;

  return (
    <Screen
      refreshing={isFetching}
      onRefresh={() => {
        void refresh();
      }}
    >
      <View className="mb-5 flex-row items-center gap-3">
        <Avatar
          uri={profileQuery.data?.student.avatar}
          name={profileQuery.data?.student.name ?? "Student"}
        />
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-[1.2px] text-primary">
            Student portal
          </Text>
          <Text className="mt-1 text-[20px] font-extrabold leading-[26px] text-foreground">
            {greeting}
          </Text>
          <Text className="mt-0.5 text-[12px] text-muted-foreground">
            {profileQuery.data?.student.studentId ?? "Your records, in one place"}
          </Text>
        </View>
      </View>

      {error && !hasData ? (
        <ErrorState
          title="Couldn't load your dashboard"
          message="Check your connection and try again."
          onRetry={() => {
            void refresh();
          }}
        />
      ) : (
        <>
          {error && hasData ? (
            <View className="mb-4">
              <InlineError
                message="Some records could not be refreshed."
                onRetry={() => {
                  void refresh();
                }}
              />
            </View>
          ) : null}

          <HeroCard
            image={images.homeHero}
            kicker={`Today · ${formatDate(today, "long").toUpperCase()}`}
            title={
              attendanceSummary.total === 0
                ? "Your records will appear here"
                : attendanceSummary.percent >= 85
                  ? "You're on track this term"
                  : "A few days need attention"
            }
            description={
              attendanceSummary.total === 0
                ? "Attendance and results update as your school records them."
                : "Pull down anytime to refresh your latest records."
            }
            accessibilityLabel="Student with cards for attendance, exams and fees"
          />

          {isLoading ? (
            <LoadingState label="Loading your dashboard…" />
          ) : (
            <>
              <View className="mt-4">
                <Card onPress={() => router.push("/attendance")}>
                  <SectionHeader
                    title="Attendance this month"
                    actionLabel="View attendance"
                    onPress={() => router.push("/attendance")}
                  />
                  <View className="mt-1 flex-row items-end justify-between">
                    <View>
                      <Text className="text-[34px] font-extrabold leading-[40px] tracking-[-1px] text-foreground">
                        {attendanceSummary.percent}%
                      </Text>
                      <Text className="text-[11px] text-muted-foreground">
                        Present this month
                      </Text>
                    </View>
                    <Text className="text-[11px] font-semibold text-muted-foreground">
                      {attendanceSummary.present}P · {attendanceSummary.absent}A ·{" "}
                      {attendanceSummary.late}L
                    </Text>
                  </View>
                  <View className="mt-3">
                    <ProgressBar value={attendanceSummary.percent} />
                  </View>
                </Card>
              </View>

              <View className="mt-4 flex-row gap-3">
                <ActionTile
                  label="Attendance"
                  caption="Daily record"
                  icon="calendar-outline"
                  onPress={() => router.push("/attendance")}
                />
                <ActionTile
                  label="Exams"
                  caption="Dates & results"
                  icon="document-text-outline"
                  onPress={() => router.push("/exams")}
                />
              </View>
              <View className="mt-3 flex-row gap-3">
                <ActionTile
                  label="Fees"
                  caption="Balance & paid"
                  icon="wallet-outline"
                  onPress={() => router.push("/fees")}
                />
                <ActionTile
                  label="Profile"
                  caption="Your details"
                  icon="person-circle-outline"
                  onPress={() => router.push("/profile")}
                />
              </View>

              <View className="mt-6">
                <SectionHeader
                  title="Next exam"
                  actionLabel="See all exams"
                  onPress={() => router.push("/exams")}
                />
                {nextExam ? (
                  <Card
                    onPress={() =>
                      router.push({
                        pathname: "/exam-detail/[id]",
                        params: { id: nextExam.examId },
                      })
                    }
                    accessibilityLabel={`Open ${nextExam.title} result`}
                  >
                    <View className="flex-row items-start justify-between gap-3">
                      <View className="flex-1">
                        <Text className="text-[10px] font-bold uppercase tracking-[0.8px] text-primary">
                          {nextExam.examType}
                        </Text>
                        <Text className="mt-1 text-[15px] font-bold text-foreground">
                          {nextExam.title}
                        </Text>
                        <Text className="mt-1 text-[12px] text-muted-foreground">
                          {formatDateRange(nextExam.startDate, nextExam.endDate)}
                          {nextExam.term ? ` · ${nextExam.term}` : ""}
                        </Text>
                      </View>
                      {resultBadge ? (
                        <Badge label={resultBadge.label} tone={resultBadge.tone} />
                      ) : null}
                    </View>
                  </Card>
                ) : (
                  <Card className="flex-row items-center gap-3">
                    <IconChip name="calendar-outline" />
                    <Text className="flex-1 text-[13px] text-muted-foreground">
                      No upcoming exams right now.
                    </Text>
                  </Card>
                )}
              </View>

              <View className="mt-4">
                <SectionHeader
                  title="Fee balance"
                  actionLabel="View fees"
                  onPress={() => router.push("/fees")}
                />
                <Card
                  onPress={() => router.push("/fees")}
                  accessibilityLabel="View fee records"
                >
                  <View className="flex-row items-center gap-3">
                    <View className="flex-1">
                      <Text className="text-[10px] font-bold uppercase tracking-[0.8px] text-primary">
                        {feeSummary.outstanding === 0
                          ? "All clear"
                          : "Outstanding"}
                      </Text>
                      <Text className="mt-1 text-[26px] font-extrabold leading-[32px] text-foreground">
                        {formatMoney(feeSummary.outstanding)}
                      </Text>
                      <Text className="mt-1 text-[11px] text-muted-foreground">
                        {feeSummary.paidPercent}% paid across your records
                      </Text>
                    </View>
                    {feeSummary.outstanding === 0 ? (
                      <Image
                        source={images.feePaidSuccess}
                        style={{ width: 76, height: 76 }}
                        resizeMode="contain"
                        accessible
                        accessibilityLabel="Fee fully settled"
                      />
                    ) : (
                      <IconChip name="wallet-outline" chipSize={56} size={26} />
                    )}
                  </View>
                </Card>
              </View>

              <View className="mt-6">
                <SectionHeader title="Recent activity" />
                {recentActivity.length === 0 ? (
                  <EmptyState
                    image={images.attendanceEmpty}
                    title="Nothing recent yet"
                    description="New attendance and payment records will show up here."
                  />
                ) : (
                  <View className="gap-3">
                    {recentActivity.map((item) => (
                      <Card key={item.id} className="py-3">
                        <View className="flex-row items-center gap-3">
                          <IconChip name={item.icon} />
                          <View className="flex-1">
                            <Text className="text-[13px] font-bold text-foreground">
                              {item.title}
                            </Text>
                            <Text className="mt-0.5 text-[11px] text-muted-foreground">
                              {item.caption}
                            </Text>
                          </View>
                          <Badge label={item.label} tone={item.tone} />
                        </View>
                      </Card>
                    ))}
                  </View>
                )}
              </View>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
