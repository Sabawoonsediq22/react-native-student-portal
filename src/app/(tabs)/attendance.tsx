import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { HeroCard } from "@/components/ui/hero-card";
import { IconChip } from "@/components/ui/icon-chip";
import { MetricTile } from "@/components/ui/metric-tile";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SectionHeader } from "@/components/ui/section-header";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { images } from "@/constants/images";
import { useStudentAttendance } from "@/hooks/use-student-data";
import {
  attendanceStatusDisplay,
  attendanceStatusIcon,
  statusColor,
} from "@/lib/status";
import {
  buildWeekStrip,
  computeAttendanceSummary,
  formatDate,
  getLast30DayRange,
  getMonthRange,
  groupAttendanceByMonth,
  type DateRange,
} from "@/lib/utils";
import { brandColors } from "@/theme";
import type { AttendanceRangeKey } from "@/types";

const RANGE_OPTIONS: { value: AttendanceRangeKey; label: string }[] = [
  { value: "month", label: "This month" },
  { value: "last30", label: "Last 30" },
  { value: "all", label: "All" },
];

export default function AttendanceScreen() {
  const [rangeKey, setRangeKey] = useState<AttendanceRangeKey>("month");

  const range = useMemo<DateRange>(() => {
    if (rangeKey === "month") return getMonthRange();
    if (rangeKey === "last30") return getLast30DayRange();
    return {};
  }, [rangeKey]);

  const query = useStudentAttendance(range);
  const rows = useMemo(() => query.data ?? [], [query.data]);
  const summary = useMemo(() => computeAttendanceSummary(rows), [rows]);
  const weekStrip = useMemo(() => buildWeekStrip(rows), [rows]);
  const groups = useMemo(() => groupAttendanceByMonth(rows), [rows]);

  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => {
        void query.refetch();
      }}
    >
      <ScreenHeader
        eyebrow="Student portal"
        title="Attendance"
        description="Your class attendance record"
        action={<NotificationBell />}
      />

      <SegmentedControl
        accessibilityLabel="Attendance date range"
        options={RANGE_OPTIONS}
        value={rangeKey}
        onChange={setRangeKey}
      />

      <View className="mt-4">
        {query.isPending ? (
          <LoadingState label="Loading your attendance…" />
        ) : query.isError && rows.length === 0 ? (
          <ErrorState
            title="Couldn't load attendance"
            onRetry={() => {
              void query.refetch();
            }}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            image={images.attendanceEmpty}
            title="No attendance records yet"
            description="Records will appear here as your classes mark attendance."
            actionLabel="Refresh"
            onAction={() => {
              void query.refetch();
            }}
          />
        ) : (
          <>
            {query.isError ? (
              <View className="mb-4">
                <InlineError
                  message="Showing your last loaded records. Refresh to try again."
                  onRetry={() => {
                    void query.refetch();
                  }}
                />
              </View>
            ) : null}

            <HeroCard
              image={images.attendanceHero}
              kicker="Overall attendance"
              title={`${summary.percent}% present`}
              description={`${summary.total} recorded ${summary.total === 1 ? "day" : "days"}`}
              accessibilityLabel="Calendar with attendance marks"
            >
              <View className="mt-3">
                <ProgressBar value={summary.percent} />
              </View>
            </HeroCard>

            <View className="mt-3 flex-row gap-3">
              <MetricTile
                label="Present"
                value={String(summary.present)}
                icon="present"
                color={brandColors.success}
              />
              <MetricTile
                label="Absent"
                value={String(summary.absent)}
                icon="absent"
                color={brandColors.destructive}
              />
              <MetricTile
                label="Late"
                value={String(summary.late)}
                icon="late"
                color={brandColors.warning}
              />
            </View>

            <View className="mt-4">
              <Card className="py-3">
                <Text className="text-[10px] font-bold uppercase tracking-[0.8px] text-primary">
                  Last 7 days
                </Text>
                <View className="mt-3 flex-row justify-between">
                  {weekStrip.map((cell) => {
                    const status = cell.status
                      ? attendanceStatusDisplay(cell.status)
                      : null;
                    return (
                      <View key={cell.iso} className="w-10 items-center">
                        <Text className="text-[10px] font-semibold text-muted-foreground">
                          {cell.label}
                        </Text>
                        <View className="mt-1.5 h-8 w-8 items-center justify-center rounded-full bg-secondary">
                          {cell.status ? (
                            <AppIcon
                              name={attendanceStatusIcon(cell.status)}
                              size={18}
                              color={status ? statusColor(status.tone) : brandColors.primary}
                            />
                          ) : (
                            <AppIcon
                              name="empty"
                              size={16}
                              color={brandColors.mutedForeground}
                            />
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </Card>
            </View>

            {groups.map((group) => (
              <View key={group.key} className="mt-5">
                <SectionHeader title={group.label} />
                <View className="gap-3">
                  {group.rows.map((row) => {
                    const status = attendanceStatusDisplay(row.status);
                    return (
                      <Card key={row.id} className="py-3">
                        <View className="flex-row items-center gap-3">
                          <IconChip
                            name={attendanceStatusIcon(row.status)}
                            size={19}
                            color={statusColor(status.tone)}
                          />
                          <View className="flex-1">
                            <Text className="text-[13px] font-bold text-foreground">
                              {row.className}
                            </Text>
                            <Text className="mt-0.5 text-[11px] text-muted-foreground">
                              {formatDate(row.date, "long")}
                            </Text>
                          </View>
                          <Badge label={status.label} tone={status.tone} />
                        </View>
                      </Card>
                    );
                  })}
                </View>
              </View>
            ))}
          </>
        )}
      </View>
    </Screen>
  );
}
