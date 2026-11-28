import type { IconName } from "@/components/ui/app-icon";
import type { BadgeTone } from "@/components/ui/badge";
import { isFeePaid, parseDecimalToCents } from "@/lib/utils";
import { brandColors } from "@/theme";
import type { AttendanceStatus, ExamHistoryItem, FeeRow } from "@/types";

export type StatusDisplay = {
  label: string;
  tone: BadgeTone;
};

export function attendanceStatusDisplay(status: AttendanceStatus): StatusDisplay {
  switch (status) {
    case "present":
      return { label: "Present", tone: "success" };
    case "absent":
      return { label: "Absent", tone: "destructive" };
    case "late":
      return { label: "Late", tone: "warning" };
    default:
      return { label: "Unknown", tone: "neutral" };
  }
}

export function attendanceStatusIcon(status: AttendanceStatus): IconName {
  switch (status) {
    case "present":
      return "checkmark-circle";
    case "absent":
      return "close-circle-outline";
    case "late":
      return "time-outline";
    default:
      return "help-circle-outline";
  }
}

export function statusColor(tone: BadgeTone): string {
  switch (tone) {
    case "success":
      return brandColors.success;
    case "destructive":
      return brandColors.destructive;
    case "warning":
      return brandColors.warning;
    case "info":
      return brandColors.info;
    case "primary":
      return brandColors.primary;
    default:
      return brandColors.mutedForeground;
  }
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Published results win over exam lifecycle; pending results stay honest. */
export function examResultDisplay(item: ExamHistoryItem): StatusDisplay {
  if (item.result) {
    if (item.result.grade === null && !item.result.passed) {
      return { label: "Withheld", tone: "neutral" };
    }
    return item.result.passed
      ? { label: "Pass", tone: "success" }
      : { label: "Fail", tone: "destructive" };
  }

  if (item.examStatus === "cancelled") {
    return { label: "Cancelled", tone: "destructive" };
  }
  if (item.examStatus === "completed") {
    return { label: "Result pending", tone: "warning" };
  }
  if (item.examStatus === "ongoing") {
    return { label: "Ongoing", tone: "info" };
  }
  if (item.examStatus === "scheduled") {
    return { label: "Scheduled", tone: "info" };
  }
  return {
    label: item.examStatus ? titleCase(item.examStatus) : "Upcoming",
    tone: "neutral",
  };
}

export function feeStatusDisplay(row: FeeRow): StatusDisplay {
  if (isFeePaid(row)) {
    return { label: "Paid", tone: "success" };
  }
  if (parseDecimalToCents(row.feePaid) > 0) {
    return { label: "Partial", tone: "warning" };
  }
  return { label: "Pending", tone: "destructive" };
}
