import { useMemo, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Screen } from "@/components/ui/screen";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { PageHeader } from "@/components/student/page-header";
import { StatTile } from "@/components/student/stat-tile";
import { images } from "@/constants/images";
import {
  useStudentAttendance,
  useStudentMe,
} from "@/hooks/use-student-data";
import {
  attendanceStatusDisplay,
  attendanceStatusIcon,
  statusColor,
} from "@/lib/status";
import { computeAttendanceSummary, formatDate } from "@/lib/utils";
import type { AttendanceRow } from "@/types";

export default function AttendanceScreen() {
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [classPickerOpen, setClassPickerOpen] = useState(false);
  const studentQuery = useStudentMe();
  const classes = studentQuery.data?.classes ?? [];
  const selectedClass =
    classes.find((item) => item.id === selectedClassId) ?? classes[0];
  const query = useStudentAttendance({});
  const rows = useMemo(
    () =>
      selectedClass
        ? (query.data ?? []).filter(
            (row) => row.className === selectedClass.name,
          )
        : [],
    [query.data, selectedClass],
  );
  const summary = useMemo(() => computeAttendanceSummary(rows), [rows]);

  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <PageHeader
        title="Attendance"
        description="Keep an eye on your class presence."
      />
      {studentQuery.isPending ? (
        <LoadingState label="Loading your classes..." />
      ) : null}
      {studentQuery.isError && classes.length === 0 ? (
        <ErrorState
          title="Couldn't load your classes"
          onRetry={() => void studentQuery.refetch()}
        />
      ) : null}
      {!studentQuery.isPending && !studentQuery.isError && classes.length === 0 ? (
        <EmptyState
          image={images.attendanceEmpty}
          title="No classes enrolled"
          description="Your attendance will appear here once you are enrolled in a class."
        />
      ) : null}
      {classes.length > 0 && selectedClass ? (
        <>
          <Text className="mb-2 text-caption font-semibold text-muted-foreground">
            Class
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Choose class. Selected: ${selectedClass.name}`}
            accessibilityState={{ expanded: classPickerOpen }}
            onPress={() => setClassPickerOpen(true)}
            className="min-h-12 flex-row items-center justify-between rounded-2xl border border-border bg-card px-4"
          >
            <Text className="text-body font-semibold text-foreground">
              {selectedClass.name}
            </Text>
            <View style={{ transform: [{ rotate: "90deg" }] }}>
              <AppIcon name="chevron-right" size={18} color="#039FA8" />
            </View>
          </Pressable>
          <Modal
            visible={classPickerOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setClassPickerOpen(false)}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close class picker"
              onPress={() => setClassPickerOpen(false)}
              className="flex-1 justify-center bg-black/40 px-6"
            >
              <Pressable
                onPress={(event) => event.stopPropagation()}
                className="rounded-2xl bg-card p-4"
              >
                <Text className="mb-3 text-subtitle text-foreground">
                  Select a class
                </Text>
                {classes.map((item) => {
                  const isSelected = item.id === selectedClass.id;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => {
                        setSelectedClassId(item.id);
                        setClassPickerOpen(false);
                      }}
                      className={`min-h-12 justify-center rounded-xl px-3 ${isSelected ? "bg-primary-soft" : ""}`}
                    >
                      <Text
                        className={`text-body ${isSelected ? "font-bold text-primary" : "text-foreground"}`}
                      >
                        {item.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </Pressable>
            </Pressable>
          </Modal>
        </>
      ) : null}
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
        {!query.isPending && !query.isError && rows.length === 0 && selectedClass ? (
          <EmptyState
            image={images.attendanceEmpty}
            title="No attendance for this class"
            description={`Attendance records for ${selectedClass.name} will appear here once your class is marked.`}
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
            <Card className="bg-primary">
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
            <View className="my-6 flex-row gap-2">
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
            <ClassStrip rows={rows} />
          </>
        ) : null}
      </View>
    </Screen>
  );
}

function ClassStrip({ rows }: { rows: AttendanceRow[] }) {
  const sortedRows = useMemo(
    () => [...rows].sort((first, second) => second.date.localeCompare(first.date)),
    [rows],
  );

  return (
    <Card>
      <Text className="text-[12px] font-bold text-foreground">
        Class attendance
      </Text>
      <View className="mt-3">
        {sortedRows.map((row) => {
          const display = attendanceStatusDisplay(row.status);
          return (
            <View
              key={row.id}
              accessibilityLabel={`${formatDate(row.date, "short")}: ${display.label}`}
              className="flex-row items-center gap-3 border-t border-border py-3"
            >
              <View className="h-9 w-9 items-center justify-center rounded-full bg-secondary">
                <AppIcon
                  name={attendanceStatusIcon(row.status)}
                  size={17}
                  color={statusColor(display.tone)}
                />
              </View>
              <Text className="flex-1 text-caption font-semibold text-foreground">
                {formatDate(row.date, "medium")}
              </Text>
              <Text
                className="text-caption font-bold"
                style={{ color: statusColor(display.tone) }}
              >
                {display.label}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
