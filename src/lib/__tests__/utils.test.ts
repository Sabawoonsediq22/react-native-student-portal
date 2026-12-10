import {
  buildWeekStrip,
  computeAttendanceSummary,
  computeFeeSummary,
  formatDate,
  formatDateRange,
  formatMoney,
  formatPercent,
  getFeeBalanceCents,
  getInitials,
  getLast30DayRange,
  getMonthRange,
  isFeePaid,
  matchesExamFilter,
  matchesExamSearch,
  parseDecimalToCents,
  selectExams,
  sortExamsForDisplay,
  toIsoDate,
} from "@/lib/utils";
import type { AttendanceRow, ExamHistoryItem, FeeRow } from "@/types";

function attendanceRow(
  id: string,
  date: string,
  status: AttendanceRow["status"],
): AttendanceRow {
  return {
    id,
    date,
    status,
    className: "Grade 10",
    recordedAt: `${date}T08:00:00.000Z`,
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

describe("date helpers", () => {
  it("formats a local date as an ISO day", () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("builds the current month range", () => {
    expect(getMonthRange(new Date(2026, 1, 14))).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
    });
  });

  it("builds a 30-day inclusive range", () => {
    expect(getLast30DayRange(new Date(2026, 2, 30))).toEqual({
      from: "2026-03-01",
      to: "2026-03-30",
    });
  });

  it("formats dates in the requested style", () => {
    expect(formatDate("2026-06-15", "short")).toBe("Jun 15");
    expect(formatDate("2026-06-15", "medium")).toBe("Jun 15, 2026");
    expect(formatDate("2026-06-15", "long")).toBe("Monday, June 15, 2026");
    expect(formatDate("not-a-date")).toBe("—");
  });

  it("collapses same-month ranges and falls back to two dates", () => {
    expect(formatDateRange("2026-06-01", "2026-06-15")).toBe("01–15 Jun");
    expect(formatDateRange("2026-06-28", "2026-07-02")).toBe(
      "Jun 28 – Jul 02",
    );
    expect(formatDateRange("bad", "2026-07-02")).toBe("—");
  });

  it("marks the last seven days in the week strip", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 15, 12));

    const strip = buildWeekStrip([attendanceRow("a", "2026-06-15", "present")]);

    expect(strip).toHaveLength(7);
    expect(strip[6]).toEqual({
      iso: "2026-06-15",
      label: "M",
      status: "present",
    });
    expect(strip[0].status).toBeNull();

    jest.useRealTimers();
  });
});

describe("money helpers", () => {
  it("converts decimal strings to integer cents without floats", () => {
    expect(parseDecimalToCents("1234.56")).toBe(123456);
    expect(parseDecimalToCents("12.5")).toBe(1250);
    expect(parseDecimalToCents("12")).toBe(1200);
    expect(parseDecimalToCents("12.345")).toBe(1234);
    expect(parseDecimalToCents(null)).toBe(0);
  });

  it("formats cents with two decimals and thousands separators", () => {
    expect(formatMoney(123456)).toBe("1,234.56");
    expect(formatMoney(-123456)).toBe("-1,234.56");
    expect(formatMoney(0)).toBe("0.00");
  });

  it("formats percentages and rejects invalid values", () => {
    expect(formatPercent("87.5")).toBe("87.5%");
    expect(formatPercent("83.333")).toBe("83.33%");
    expect(formatPercent("0")).toBe("0%");
    expect(formatPercent("nope")).toBe("—");
  });
});

describe("attendance summary", () => {
  it("counts each status and computes the present percentage", () => {
    const summary = computeAttendanceSummary([
      attendanceRow("a", "2026-06-01", "present"),
      attendanceRow("b", "2026-06-02", "absent"),
      attendanceRow("c", "2026-06-03", "late"),
      attendanceRow("d", "2026-06-04", "unknown"),
    ]);

    expect(summary).toEqual({
      present: 1,
      absent: 1,
      late: 1,
      unknown: 1,
      total: 4,
      percent: 25,
    });
  });

  it("does not divide by zero", () => {
    expect(computeAttendanceSummary([]).percent).toBe(0);
  });
});

describe("fee summary and balances", () => {
  it("totals billed, discount, paid and outstanding amounts", () => {
    const summary = computeFeeSummary([
      feeRow({
        id: "paid",
        feeToBePaid: "1000.00",
        discount: "100.00",
        feePaid: "900.00",
      }),
      feeRow({
        id: "due",
        feeToBePaid: "500.00",
        feePaid: "200.00",
        feeUnpaid: "300.00",
      }),
    ]);

    expect(summary).toEqual({
      billed: 150000,
      discount: 10000,
      paid: 110000,
      outstanding: 30000,
      paidPercent: 79,
    });
  });

  it("uses the server balance when present and derives it otherwise", () => {
    expect(
      getFeeBalanceCents(feeRow({ feeToBePaid: "500.00", feeUnpaid: "300.00" })),
    ).toBe(30000);
    expect(
      getFeeBalanceCents(
        feeRow({
          feeToBePaid: "500.00",
          discount: "50.00",
          feePaid: "200.00",
          feeUnpaid: null,
        }),
      ),
    ).toBe(25000);
  });

  it("treats a zero balance as paid", () => {
    expect(isFeePaid(feeRow({ feeToBePaid: "500.00", feePaid: "500.00" }))).toBe(
      true,
    );
    expect(isFeePaid(feeRow({ feeToBePaid: "500.00", feePaid: "100.00" }))).toBe(
      false,
    );
  });
});

describe("exam filter", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 15, 12));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("includes everything in the all view", () => {
    expect(matchesExamFilter(examItem({}), "all")).toBe(true);
  });

  it("only includes published results in the results view", () => {
    const published = examItem({
      result: {
        obtained: "80",
        percent: "80",
        grade: "A",
        passed: true,
        totalSessions: 1,
        absentSessions: 0,
      },
    });

    expect(matchesExamFilter(published, "results")).toBe(true);
    expect(matchesExamFilter(examItem({}), "results")).toBe(false);
  });

  it("keeps future pending exams and drops completed or past ones", () => {
    expect(
      matchesExamFilter(examItem({ endDate: "2026-06-20" }), "upcoming"),
    ).toBe(true);
    expect(
      matchesExamFilter(examItem({ endDate: "2026-06-10" }), "upcoming"),
    ).toBe(false);
    expect(
      matchesExamFilter(
        examItem({ endDate: "2026-06-20", examStatus: "completed" }),
        "upcoming",
      ),
    ).toBe(false);
    expect(
      matchesExamFilter(
        examItem({ endDate: "2026-06-20", examStatus: "cancelled" }),
        "upcoming",
      ),
    ).toBe(false);
  });
});

describe("exam search and ordering", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 15, 12));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("matches title, type and term without case sensitivity", () => {
    const item = examItem({
      title: "Data Structures",
      examType: "Written",
      term: "Spring 2026",
    });

    expect(matchesExamSearch(item, "")).toBe(true);
    expect(matchesExamSearch(item, "data")).toBe(true);
    expect(matchesExamSearch(item, "WRITTEN")).toBe(true);
    expect(matchesExamSearch(item, "spring 2026")).toBe(true);
    expect(matchesExamSearch(item, "algebra")).toBe(false);
  });

  it("orders upcoming exams by soonest start date", () => {
    const later = examItem({
      examId: "later",
      startDate: "2026-06-25",
      endDate: "2026-06-26",
    });
    const sooner = examItem({
      examId: "sooner",
      startDate: "2026-06-18",
      endDate: "2026-06-19",
    });

    expect(
      sortExamsForDisplay([later, sooner], "upcoming").map((item) => item.examId),
    ).toEqual(["sooner", "later"]);
  });

  it("orders results newest first and puts upcoming exams first in all", () => {
    const olderResult = examItem({
      examId: "older-result",
      startDate: "2026-05-01",
      endDate: "2026-05-02",
      result: {
        obtained: "70",
        percent: "70",
        grade: "B",
        passed: true,
        totalSessions: 1,
        absentSessions: 0,
      },
    });
    const newerResult = examItem({
      examId: "newer-result",
      startDate: "2026-05-20",
      endDate: "2026-05-21",
      result: {
        obtained: "90",
        percent: "90",
        grade: "A",
        passed: true,
        totalSessions: 1,
        absentSessions: 0,
      },
    });
    const upcoming = examItem({
      examId: "upcoming",
      startDate: "2026-06-20",
      endDate: "2026-06-21",
    });

    expect(
      sortExamsForDisplay([olderResult, newerResult], "results").map(
        (item) => item.examId,
      ),
    ).toEqual(["newer-result", "older-result"]);

    expect(
      sortExamsForDisplay([olderResult, upcoming, newerResult], "all").map(
        (item) => item.examId,
      ),
    ).toEqual(["upcoming", "newer-result", "older-result"]);
  });

  it("combines the status filter and the search query", () => {
    const matchingUpcoming = examItem({
      examId: "matching-upcoming",
      title: "Math Midterm",
      startDate: "2026-06-20",
      endDate: "2026-06-21",
    });
    const otherUpcoming = examItem({
      examId: "other-upcoming",
      title: "Physics Midterm",
      startDate: "2026-06-22",
      endDate: "2026-06-23",
    });
    const matchingResult = examItem({
      examId: "matching-result",
      title: "Math Final",
      startDate: "2026-05-01",
      endDate: "2026-05-02",
      result: {
        obtained: "80",
        percent: "80",
        grade: "A",
        passed: true,
        totalSessions: 1,
        absentSessions: 0,
      },
    });

    const items = [matchingUpcoming, otherUpcoming, matchingResult];

    expect(
      selectExams(items, "upcoming", "math").map((item) => item.examId),
    ).toEqual(["matching-upcoming"]);
    expect(
      selectExams(items, "all", "math").map((item) => item.examId),
    ).toEqual(["matching-upcoming", "matching-result"]);
    expect(selectExams(items, "results", "math")).toEqual([matchingResult]);
  });
});

describe("getInitials", () => {
  it("takes the first letter of the first two names", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("  grace   brewster murray  ")).toBe("GB");
    expect(getInitials("Plato")).toBe("P");
    expect(getInitials("")).toBe("");
  });
});
