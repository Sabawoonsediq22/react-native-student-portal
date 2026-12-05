import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Screen } from "@/components/ui/screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { PageHeader } from "@/components/student/page-header";
import { StatTile } from "@/components/student/stat-tile";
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
import type { AttendanceRangeKey } from "@/types";

const ranges: { value: AttendanceRangeKey; label: string }[] = [
  { value: "month", label: "This month" },
  { value: "last30", label: "Last 30 days" },
  { value: "all", label: "All time" },
];

export default function AttendanceScreen() {
  const [rangeKey, setRangeKey] = useState<AttendanceRangeKey>("month");
  const range = useMemo<DateRange>(
    () =>
      rangeKey === "month"
        ? getMonthRange()
        : rangeKey === "last30"
          ? getLast30DayRange()
          : {},
    [rangeKey],
  );
  const query = useStudentAttendance(range);
  const rows = query.data ?? [];
  const summary = useMemo(() => computeAttendanceSummary(rows), [rows]);
  const week = useMemo(() => buildWeekStrip(rows), [rows]);
  const groups = useMemo(() => groupAttendanceByMonth(rows), [rows]);

  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <PageHeader
        title="Attendance"
        description="Keep an eye on your class presence."
      />
      <SegmentedControl
        accessibilityLabel="Attendance date range"
        options={ranges}
        value={rangeKey}
        onChange={setRangeKey}
      />
      <View className="mt-6">
        {query.isPending ? (
          <LoadingState label="Loading your attendance..." />
        ) : null}
        {query.isError && rows.length === 0 ? (
          <ErrorState
            title="Couldn't load attendance"
            onRetry={() => void query.refetch()}
          />
        ) : null}
        {!query.isPending && !query.isError && rows.length === 0 ? (
          <EmptyState
            image={images.attendanceEmpty}
            title="No attendance yet"
            description="Your daily records will appear here once your class is marked."
            actionLabel="Refresh"
            onAction={() => void query.refetch()}
          />
        ) : null}
        {rows.length > 0 ? (
          <>
            {query.isError ? (
              <View className="mb-4">
                <InlineError
                  message="Showing your last loaded attendance."
                  onRetry={() => void query.refetch()}
                />
              </View>
            ) : null}
            <Card className="mb-4 bg-primary">
              <View className="flex-row items-start justify-between">
                <View>
                  <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-on-primary opacity-80">
                    Attendance rate
                  </Text>
                  <Text className="mt-1 text-[42px] font-extrabold leading-[48px] tracking-[-1.5px] text-on-primary">
                    {summary.percent}%
                  </Text>
                  <Text className="mt-1 text-caption text-on-primary opacity-90">
                    {summary.present} present out of {summary.total} days
                  </Text>
                </View>
                <View className="h-12 w-12 items-center justify-center rounded-2xl bg-card/20">
                  <AppIcon name="calendar" size={25} color="#FFFFFF" />
                </View>
              </View>
              <Progress
                value={summary.percent}
                className="mt-5 h-2 bg-card/30"
                indicatorClassName="bg-card"
              />
            </Card>
            <View className="mb-6 flex-row gap-2">
              <StatTile
                label="Present"
                value={summary.present}
                valueClassName="text-success"
              />
              <StatTile
                label="Absent"
                value={summary.absent}
                valueClassName="text-destructive"
              />
              <StatTile
                label="Late"
                value={summary.late}
                valueClassName="text-warning"
              />
            </View>
            <Card className="mb-7">
              <Text className="text-[12px] font-bold text-foreground">
                Last 7 days
              </Text>
              <View className="mt-4 flex-row justify-between">
                {week.map((day) => {
                  const display = day.status
                    ? attendanceStatusDisplay(day.status)
                    : null;
                  return (
                    <View key={day.iso} className="items-center">
                      <Text className="text-[11px] font-semibold text-muted-foreground">
                        {day.label}
                      </Text>
                      <View className="mt-2 h-9 w-9 items-center justify-center rounded-full bg-secondary">
                        {day.status && display ? (
                          <AppIcon
                            name={attendanceStatusIcon(day.status)}
                            size={17}
                            color={statusColor(display.tone)}
                          />
                        ) : (
                          <Text className="text-[12px] text-muted-foreground">
                            –
                          </Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </Card>
            {groups.map((group) => (
              <View key={group.key} className="mb-6">
                <Text className="mb-3 text-[12px] font-bold uppercase tracking-[1px] text-muted-foreground">
                  {group.label}
                </Text>
                <View className="gap-2">
                  {group.rows.map((row) => {
                    const display = attendanceStatusDisplay(row.status);
                    return (
                      <Card key={row.id} className="py-3">
                        <View className="flex-row items-center gap-3">
                          <View className="h-10 w-10 items-center justify-center rounded-full bg-secondary">
                            <AppIcon
                              name={attendanceStatusIcon(row.status)}
                              size={19}
                              color={statusColor(display.tone)}
                            />
                          </View>
                          <View className="flex-1">
                            <Text className="text-body font-bold text-foreground">
                              {row.className}
                            </Text>
                            <Text className="mt-0.5 text-caption text-muted-foreground">
                              {formatDate(row.date, "long")}
                            </Text>
                          </View>
                          <Badge label={display.label} tone={display.tone} />
                        </View>
                      </Card>
                    );
                  })}
                </View>
              </View>
            ))}
          </>
        ) : null}
      </View>
    </Screen>
  );
}
