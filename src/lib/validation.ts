import { z } from "zod";

/** Responses are validated at the boundary before any screen can use them. */
export const studentSchema = z.object({
  id: z.string(),
  studentId: z.string().nullable(),
  name: z.string(),
  fatherName: z.string(),
  phone: z.string().nullable(),
  gender: z.string(),
  email: z.string().nullable(),
  avatar: z.string().nullable(),
});

export const authResponseSchema = z.object({
  token: z.string(),
  expiresAt: z.string(),
  student: studentSchema,
});

export const messageSchema = z.object({
  message: z.string(),
});

export const errorResponseSchema = z.object({
  error: z.string(),
});

export const studentMeSchema = z.object({
  student: studentSchema,
  classes: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
    })
  ),
});

const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const attendanceStatusSchema = z.enum([
  "present",
  "absent",
  "late",
  "unknown",
]);

/** Unknown backend values are kept visible but never mislabelled. */
export const attendanceRowSchema = z.object({
  id: z.string(),
  date: isoDateSchema,
  status: z.string().transform(
    (value): z.infer<typeof attendanceStatusSchema> =>
      value === "present" || value === "absent" || value === "late"
        ? value
        : "unknown"
  ),
  className: z.string(),
  recordedAt: z.string(),
});

export const examHistoryItemSchema = z.object({
  examId: z.string(),
  title: z.string(),
  examType: z.string(),
  program: z.string().nullable(),
  term: z.string().nullable(),
  examStatus: z.string(),
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  participantStatus: z.string(),
  result: z
    .object({
      obtained: z.string(),
      percent: z.string(),
      grade: z.string().nullable(),
      passed: z.boolean(),
      totalSessions: z.number(),
      absentSessions: z.number(),
    })
    .nullable(),
});

export const examResultSchema = z.object({
  examId: z.string(),
  examTitle: z.string(),
  obtained: z.string(),
  percent: z.string(),
  grade: z.string().nullable(),
  passed: z.boolean(),
  totalSessions: z.number(),
  absentSessions: z.number(),
  publishedAt: z.string(),
});

/** Drizzle numeric columns arrive as decimal strings, never floats. */
export const feeRowSchema = z.object({
  id: z.string(),
  classId: z.string(),
  className: z.string(),
  feeToBePaid: z.string(),
  feePaid: z.string().nullable(),
  discount: z.string(),
  feeUnpaid: z.string().nullable(),
  paymentDate: isoDateSchema.nullable(),
  createdAt: z.string(),
});

/** Alerts are derived server-side from the student's own records. */
export const studentNotificationSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  type: z.enum(["info", "success", "warning"]),
  createdAt: z.string(),
  target: z.enum(["fees", "exams", "result", "attendance", "enrollment"]),
  targetId: z.string().nullable(),
});

/** Payload attached to server-sent pushes; never trusted without validation. */
export const pushNotificationDataSchema = z.object({
  target: z.enum([
    "notifications",
    "fees",
    "exams",
    "result",
    "attendance",
    "enrollment",
    "profile",
  ]),
  targetId: z.string().optional(),
});
