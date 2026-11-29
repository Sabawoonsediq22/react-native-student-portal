import { useQuery } from "@tanstack/react-query";
import {
  getStudentAttendance,
  getStudentExamResult,
  getStudentExams,
  getStudentFees,
  getStudentMe,
  getStudentNotifications,
} from "@/lib/api";
import type { DateRange } from "@/lib/utils";

/** The signed-in student's profile; the token comes from Secure Store. */
export function useStudentMe() {
  return useQuery({
    queryKey: ["student", "me"],
    queryFn: getStudentMe,
  });
}

/** Only the signed-in student's attendance; the token comes from Secure Store. */
export function useStudentAttendance(range: DateRange) {
  return useQuery({
    queryKey: ["student", "attendance", range.from ?? null, range.to ?? null],
    queryFn: () => getStudentAttendance(range),
  });
}

export function useStudentExams() {
  return useQuery({
    queryKey: ["student", "exams"],
    queryFn: getStudentExams,
  });
}

export function useStudentExamResult(examId: string, enabled = true) {
  return useQuery({
    queryKey: ["student", "exam-result", examId],
    queryFn: () => getStudentExamResult(examId),
    enabled: enabled && examId.length > 0,
  });
}

export function useStudentFees() {
  return useQuery({
    queryKey: ["student", "fees"],
    queryFn: getStudentFees,
  });
}

/** Alerts derived from the signed-in student's own fee/exam/attendance data. */
export function useStudentNotifications() {
  return useQuery({
    queryKey: ["student", "notifications"],
    queryFn: getStudentNotifications,
    staleTime: 60_000,
  });
}
