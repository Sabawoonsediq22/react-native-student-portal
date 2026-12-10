import type {
  AttendanceRow,
  AttendanceStatus,
  ExamFilter,
  ExamHistoryItem,
  FeeRow,
} from "@/types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge utility classes while keeping the last supplied Tailwind value. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export type DateRange = { from?: string; to?: string };

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getMonthRange(date = new Date()): DateRange {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { from: toIsoDate(first), to: toIsoDate(last) };
}

export function getLast30DayRange(date = new Date()): DateRange {
  const start = new Date(date);
  start.setDate(start.getDate() - 29);
  return { from: toIsoDate(start), to: toIsoDate(date) };
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function asLocalDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00`);
}

export function formatDate(
  isoDate: string,
  style: "short" | "medium" | "long" = "medium"
): string {
  const date = asLocalDate(isoDate);
  if (Number.isNaN(date.getTime())) return "—";

  const options: Intl.DateTimeFormatOptions =
    style === "short"
      ? { day: "2-digit", month: "short" }
      : style === "long"
        ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
        : { day: "numeric", month: "short", year: "numeric" };

  return new Intl.DateTimeFormat("en-US", options).format(date);
}

export function formatDateRange(start: string, end: string): string {
  const startDate = asLocalDate(start);
  const endDate = asLocalDate(end);
  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime())
  ) {
    return "—";
  }

  const sameMonth =
    startDate.getFullYear() === endDate.getFullYear() &&
    startDate.getMonth() === endDate.getMonth();

  if (sameMonth) {
    const startDay = String(startDate.getDate()).padStart(2, "0");
    const endDay = String(endDate.getDate()).padStart(2, "0");
    const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
      startDate
    );
    return `${startDay}–${endDay} ${month}`;
  }

  return `${formatDate(start, "short")} – ${formatDate(end, "short")}`;
}

export function formatMonthYear(isoDate: string): string {
  const date = asLocalDate(isoDate);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

/** Decimal strings are converted to integer cents without float math. */
export function parseDecimalToCents(value: string | null): number {
  if (!value) return 0;
  const [whole = "0", fraction = ""] = value.trim().split(".");
  const wholeNumber = Number(whole);
  if (!Number.isFinite(wholeNumber)) return 0;
  const cents = Number(`${fraction || "0"}00`.slice(0, 2));
  return wholeNumber * 100 + (Number.isFinite(cents) ? cents : 0);
}

export function formatMoney(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const amount = Math.abs(cents) / 100;
  return `${sign}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatPercent(value: string): string {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return "—";
  const formatted = parsed.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${formatted}%`;
}

export type AttendanceSummary = {
  present: number;
  absent: number;
  late: number;
  unknown: number;
  total: number;
  percent: number;
};

export function computeAttendanceSummary(
  rows: AttendanceRow[]
): AttendanceSummary {
  let present = 0;
  let absent = 0;
  let late = 0;
  let unknown = 0;

  for (const row of rows) {
    if (row.status === "present") present += 1;
    else if (row.status === "absent") absent += 1;
    else if (row.status === "late") late += 1;
    else unknown += 1;
  }

  const total = rows.length;
  return {
    present,
    absent,
    late,
    unknown,
    total,
    percent: total === 0 ? 0 : Math.round((present / total) * 100),
  };
}

export type WeekDayCell = {
  iso: string;
  label: string;
  status: AttendanceStatus | null;
};

export function buildWeekStrip(rows: AttendanceRow[]): WeekDayCell[] {
  const byDate = new Map(rows.map((row) => [row.date, row.status]));
  const today = new Date();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const iso = toIsoDate(date);
    return {
      iso,
      label: WEEKDAY_LABELS[date.getDay()],
      status: byDate.get(iso) ?? null,
    };
  });
}

export type FeeSummary = {
  billed: number;
  discount: number;
  paid: number;
  outstanding: number;
  paidPercent: number;
};

export function computeFeeSummary(rows: FeeRow[]): FeeSummary {
  let billed = 0;
  let discount = 0;
  let paid = 0;
  let outstanding = 0;

  for (const row of rows) {
    const rowBilled = parseDecimalToCents(row.feeToBePaid);
    const rowDiscount = parseDecimalToCents(row.discount);
    const rowPaid = parseDecimalToCents(row.feePaid);
    const rowUnpaid = row.feeUnpaid
      ? parseDecimalToCents(row.feeUnpaid)
      : Math.max(0, rowBilled - rowDiscount - rowPaid);

    billed += rowBilled;
    discount += rowDiscount;
    paid += rowPaid;
    outstanding += rowUnpaid;
  }

  const payable = Math.max(0, billed - discount);
  return {
    billed,
    discount,
    paid,
    outstanding,
    paidPercent:
      payable === 0 ? 100 : Math.min(100, Math.round((paid / payable) * 100)),
  };
}

export function getFeeBalanceCents(row: FeeRow): number {
  if (row.feeUnpaid) return parseDecimalToCents(row.feeUnpaid);
  const billed = parseDecimalToCents(row.feeToBePaid);
  const discount = parseDecimalToCents(row.discount);
  const paid = parseDecimalToCents(row.feePaid);
  return Math.max(0, billed - discount - paid);
}

export function isFeePaid(row: FeeRow): boolean {
  return getFeeBalanceCents(row) <= 0;
}

export function matchesExamFilter(
  item: ExamHistoryItem,
  filter: ExamFilter
): boolean {
  if (filter === "all") return true;
  if (filter === "results") return item.result !== null;

  const today = toIsoDate(new Date());
  return (
    item.result === null &&
    item.endDate >= today &&
    item.examStatus !== "completed" &&
    item.examStatus !== "cancelled"
  );
}

/** Match the fields a student is most likely to remember when searching. */
export function matchesExamSearch(
  item: ExamHistoryItem,
  query: string
): boolean {
  const term = query.trim().toLowerCase();
  if (!term) return true;

  return [item.title, item.examType, item.term ?? ""].some((value) =>
    value.toLowerCase().includes(term)
  );
}

/**
 * Order exams the way students scan them: soonest upcoming first, then the
 * most recent past records. Results-only views stay newest-first.
 */
export function sortExamsForDisplay(
  items: ExamHistoryItem[],
  filter: ExamFilter
): ExamHistoryItem[] {
  const byTitle = (a: ExamHistoryItem, b: ExamHistoryItem) =>
    a.title.localeCompare(b.title);

  if (filter === "results") {
    return [...items].sort(
      (a, b) => b.endDate.localeCompare(a.endDate) || byTitle(a, b)
    );
  }

  if (filter === "upcoming") {
    return [...items].sort(
      (a, b) => a.startDate.localeCompare(b.startDate) || byTitle(a, b)
    );
  }

  return [...items].sort((a, b) => {
    const aUpcoming = matchesExamFilter(a, "upcoming");
    const bUpcoming = matchesExamFilter(b, "upcoming");
    if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;

    return aUpcoming
      ? a.startDate.localeCompare(b.startDate) || byTitle(a, b)
      : b.endDate.localeCompare(a.endDate) || byTitle(a, b);
  });
}

/** Combine the status filter and free-text search into the visible list. */
export function selectExams(
  items: ExamHistoryItem[],
  filter: ExamFilter,
  query: string
): ExamHistoryItem[] {
  return sortExamsForDisplay(
    items.filter(
      (item) =>
        matchesExamFilter(item, filter) && matchesExamSearch(item, query)
    ),
    filter
  );
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
