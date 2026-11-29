import type { z } from "zod";
import type {
  attendanceRowSchema,
  examHistoryItemSchema,
  examResultSchema,
  feeRowSchema,
  studentNotificationSchema,
  studentSchema,
} from "@/lib/validation";

export type Student = z.infer<typeof studentSchema>;

/** The only auth data the app keeps: a bearer token and the signed-in student. */
export type StudentSession = {
  token: string;
  expiresAt: string;
  student: Student;
};

export type AttendanceRow = z.infer<typeof attendanceRowSchema>;
export type AttendanceStatus = AttendanceRow["status"];
export type ExamHistoryItem = z.infer<typeof examHistoryItemSchema>;
export type ExamResult = z.infer<typeof examResultSchema>;
export type FeeRow = z.infer<typeof feeRowSchema>;
export type StudentNotification = z.infer<typeof studentNotificationSchema>;

export type ExamFilter = "upcoming" | "results" | "all";
export type AttendanceRangeKey = "month" | "last30" | "all";
export type FeeStatusFilter = "all" | "paid" | "pending";
