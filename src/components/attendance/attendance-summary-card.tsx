import { Pressable, Text, View } from "react-native";
import { Circle, Svg } from "react-native-svg";
import { Card } from "@/components/ui/card";
import type { BadgeTone } from "@/components/ui/badge";

import { AppIcon } from "@/components/ui/app-icon";
import type { AttendanceSummary } from "@/lib/utils";
import { brandColors } from "@/theme";

const RING_SIZE = 80;
const RING_STROKE = 8;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

type ChipTone = Extract<
  BadgeTone,
  "success" | "destructive" | "warning" | "neutral"
>;

const CHIP_CLASSES: Record<
  ChipTone,
  { container: string; dot: string; text: string }
> = {
  success: {
    container: "border-success",
    dot: "bg-success",
    text: "text-success",
  },
  destructive: {
    container: "border-destructive",
    dot: "bg-destructive",
    text: "text-destructive",
  },
  warning: {
    container: "border-warning",
    dot: "bg-warning",
    text: "text-warning",
  },
  neutral: {
    container: "border-border",
    dot: "bg-muted-foreground",
    text: "text-muted-foreground",
  },
};

function StatusChip({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: ChipTone;
}) {
  const classes = CHIP_CLASSES[tone];

  return (
    <View
      accessible
      accessibilityLabel={`${value} ${label}`}
      className={`flex-row items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 ${classes.container}`}
    >
      <View className={`h-1.5 w-1.5 rounded-full ${classes.dot}`} />
      <Text className={`text-[10px] font-bold ${classes.text}`}>
        {value} {label}
      </Text>
    </View>
  );
}

type AttendanceSummaryCardProps = {
  summary: AttendanceSummary;
  onViewAttendance?: () => void;
};

/** Compact, content-sized home card: ring progress plus status breakdown. */
export function AttendanceSummaryCard({
  summary,
  onViewAttendance,
}: AttendanceSummaryCardProps) {
  const hasRecords = summary.total > 0;
  const clamped = Math.max(0, Math.min(100, summary.percent));
  const ringColor = !hasRecords
    ? brandColors.primary
    : clamped >= 85
      ? brandColors.success
      : clamped >= 60
        ? brandColors.warning
        : brandColors.destructive;

  return (
    <Card>
      <View className="mb-2 flex-row items-center justify-between gap-3">
        <Text className="flex-1 text-subtitle text-foreground">
          Attendance this month
        </Text>
        {onViewAttendance ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View attendance"
            hitSlop={8}
            onPress={onViewAttendance}
            className="flex-row items-center gap-0.5"
          >
            <Text className="text-[12px] font-bold text-primary">
              View attendance
            </Text>
            <AppIcon name="chevron-right" size={14} />
          </Pressable>
        ) : null}
      </View>

      <View className="flex-row items-center gap-3.5">
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={
            hasRecords
              ? `${clamped} percent present this month`
              : "No attendance records this month"
          }
          accessibilityValue={{ min: 0, max: 100, now: clamped }}
          className="relative h-20 w-20 shrink-0"
        >
          <Svg
            width={RING_SIZE}
            height={RING_SIZE}
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          >
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              stroke={brandColors.border}
              strokeWidth={RING_STROKE}
              fill="none"
            />
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              stroke={ringColor}
              strokeWidth={RING_STROKE}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={[RING_CIRCUMFERENCE, RING_CIRCUMFERENCE]}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - clamped / 100)}
              transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            />
          </Svg>
          <View className="absolute inset-0 items-center justify-center">
            <Text className="text-[20px] font-extrabold leading-[24px] tracking-[-0.6px] text-foreground">
              {hasRecords ? `${clamped}%` : "—"}
            </Text>
            <Text className="text-[9px] font-bold uppercase tracking-[0.6px] text-muted-foreground">
              present
            </Text>
          </View>
        </View>

        <View className="min-w-0 flex-1 gap-1.5">
          <Text className="text-[15px] font-bold leading-[20px] text-foreground">
            {hasRecords
              ? `${summary.present} of ${summary.total} days present`
              : "No records yet"}
          </Text>
          <Text className="text-[11px] leading-[15px] text-muted-foreground">
            {hasRecords
              ? clamped >= 85
                ? "You're doing great — keep it up."
                : "Every class counts. Keep going."
              : "Records appear as classes mark attendance."}
          </Text>

          <View className="flex-row flex-wrap gap-1.5">
            <StatusChip
              label="Present"
              value={summary.present}
              tone="success"
            />
            <StatusChip
              label="Absent"
              value={summary.absent}
              tone="destructive"
            />
            <StatusChip label="Late" value={summary.late} tone="warning" />
            {summary.unknown > 0 ? (
              <StatusChip
                label="Unknown"
                value={summary.unknown}
                tone="neutral"
              />
            ) : null}
          </View>
        </View>
      </View>
    </Card>
  );
}
