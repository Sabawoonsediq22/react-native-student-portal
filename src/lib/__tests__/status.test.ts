import {
  attendanceStatusDisplay,
  attendanceStatusIcon,
  examResultDisplay,
  feeStatusDisplay,
  statusColor,
} from "@/lib/status";
import { brandColors } from "@/theme";
import type { AttendanceStatus, ExamHistoryItem, FeeRow } from "@/types";

function examItem(overrides: Partial<ExamHistoryItem>): ExamHistoryItem {
  return {
    examId: "exam-1",
    title: "Midterm",
    examType: "written",
    program: null,
    term: null,
    examStatus: "scheduled",
    startDate: "2026-06-01",
    endDate: "2026-06-02",
    participantStatus: "registered",
    result: null,
    ...overrides,
  };
}

function feeRow(overrides: Partial<FeeRow>): FeeRow {
  return {
    id: "fee-1",
    classId: "class-1",
    className: "Grade 10",
    feeToBePaid: "0.00",
    feePaid: null,
    discount: "0.00",
    feeUnpaid: null,
    paymentDate: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("attendance status", () => {
  it.each<[AttendanceStatus, string, string]>([
    ["present", "Present", "present"],
    ["absent", "Absent", "absent"],
    ["late", "Late", "late"],
    ["unknown", "Unknown", "unknown"],
  ])("maps %s to its label and icon", (status, label, icon) => {
    expect(attendanceStatusDisplay(status).label).toBe(label);
    expect(attendanceStatusIcon(status)).toBe(icon);
  });

  it("uses semantic tones", () => {
    expect(attendanceStatusDisplay("present").tone).toBe("success");
    expect(attendanceStatusDisplay("absent").tone).toBe("destructive");
    expect(attendanceStatusDisplay("late").tone).toBe("warning");
    expect(attendanceStatusDisplay("unknown").tone).toBe("neutral");
  });
});

describe("status colors", () => {
  it("maps each tone to its brand color", () => {
    expect(statusColor("success")).toBe(brandColors.success);
    expect(statusColor("destructive")).toBe(brandColors.destructive);
    expect(statusColor("warning")).toBe(brandColors.warning);
    expect(statusColor("info")).toBe(brandColors.info);
    expect(statusColor("primary")).toBe(brandColors.primary);
    expect(statusColor("neutral")).toBe(brandColors.mutedForeground);
  });
});

describe("exam result display", () => {
  it("prefers a published result", () => {
    const passed = examItem({
      result: {
        obtained: "80",
        percent: "80",
        grade: "A",
        passed: true,
        totalSessions: 1,
        absentSessions: 0,
      },
    });
    expect(examResultDisplay(passed)).toEqual({
      label: "Pass",
      tone: "success",
    });

    const failed = examItem({
      result: {
        obtained: "30",
        percent: "30",
        grade: "F",
        passed: false,
        totalSessions: 1,
        absentSessions: 0,
      },
    });
    expect(examResultDisplay(failed)).toEqual({
      label: "Fail",
      tone: "destructive",
    });
  });

  it("marks a result without a grade or pass as withheld", () => {
    const withheld = examItem({
      result: {
        obtained: "0",
        percent: "0",
        grade: null,
        passed: false,
        totalSessions: 1,
        absentSessions: 1,
      },
    });
    expect(examResultDisplay(withheld)).toEqual({
      label: "Withheld",
      tone: "neutral",
    });
  });

  it.each<[string, string, string]>([
    ["cancelled", "Cancelled", "destructive"],
    ["completed", "Result pending", "warning"],
    ["ongoing", "Ongoing", "info"],
    ["scheduled", "Scheduled", "info"],
    ["rescheduled", "Rescheduled", "neutral"],
    ["", "Upcoming", "neutral"],
  ])("maps exam status %s to %s", (examStatus, label, tone) => {
    expect(examResultDisplay(examItem({ examStatus }))).toEqual({
      label,
      tone,
    });
  });
});

describe("fee status display", () => {
  it("distinguishes paid, partial and pending fees", () => {
    expect(
      feeStatusDisplay(feeRow({ feeToBePaid: "500.00", feePaid: "500.00" })),
    ).toEqual({ label: "Paid", tone: "success" });
    expect(
      feeStatusDisplay(feeRow({ feeToBePaid: "500.00", feePaid: "100.00" })),
    ).toEqual({ label: "Partial", tone: "warning" });
    expect(feeStatusDisplay(feeRow({ feeToBePaid: "500.00" }))).toEqual({
      label: "Pending",
      tone: "destructive",
    });
  });
});
