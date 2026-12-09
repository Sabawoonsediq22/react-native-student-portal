import {
  attendanceRowSchema,
  authResponseSchema,
  errorResponseSchema,
  examHistoryItemSchema,
  feeRowSchema,
  messageSchema,
  pushNotificationDataSchema,
  studentMeSchema,
  studentNotificationSchema,
  studentSchema,
} from "@/lib/validation";

const student = {
  id: "student-1",
  studentId: "STU-0001",
  name: "Ada Lovelace",
  fatherName: "Byron",
  phone: null,
  gender: "female",
  email: "ada@example.com",
  avatar: null,
};

describe("student and auth schemas", () => {
  it("accepts a complete student and auth response", () => {
    expect(studentSchema.parse(student)).toEqual(student);
    expect(
      authResponseSchema.parse({
        token: "token",
        expiresAt: "2026-12-31T00:00:00.000Z",
        student,
      }),
    ).toMatchObject({ token: "token" });
  });

  it("rejects a student missing required fields", () => {
    expect(studentSchema.safeParse({ ...student, name: undefined }).success).toBe(
      false,
    );
  });

  it("validates small message envelopes", () => {
    expect(messageSchema.parse({ message: "ok" })).toEqual({ message: "ok" });
    expect(errorResponseSchema.parse({ error: "nope" })).toEqual({
      error: "nope",
    });
    expect(messageSchema.safeParse({ message: 1 }).success).toBe(false);
  });

  it("accepts a student profile with classes", () => {
    expect(
      studentMeSchema.parse({
        student,
        classes: [{ id: "class-1", name: "Grade 10" }],
      }),
    ).toMatchObject({ classes: [{ id: "class-1" }] });
  });
});

describe("attendance schema", () => {
  const row = {
    id: "attendance-1",
    date: "2026-06-01",
    status: "present",
    className: "Grade 10",
    recordedAt: "2026-06-01T08:00:00.000Z",
  };

  it("keeps known statuses", () => {
    expect(attendanceRowSchema.parse(row).status).toBe("present");
    expect(
      attendanceRowSchema.parse({ ...row, status: "late" }).status,
    ).toBe("late");
  });

  it("maps unexpected backend statuses to unknown", () => {
    expect(
      attendanceRowSchema.parse({ ...row, status: "excused" }).status,
    ).toBe("unknown");
  });

  it("requires a real ISO date", () => {
    expect(
      attendanceRowSchema.safeParse({ ...row, date: "01/06/2026" }).success,
    ).toBe(false);
  });
});

describe("exam and fee schemas", () => {
  it("accepts an exam with a nullable result", () => {
    expect(
      examHistoryItemSchema.parse({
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
      }),
    ).toMatchObject({ examId: "exam-1", result: null });
  });

  it("accepts decimal-string fee rows", () => {
    expect(
      feeRowSchema.parse({
        id: "fee-1",
        classId: "class-1",
        className: "Grade 10",
        feeToBePaid: "1000.00",
        feePaid: "400.00",
        discount: "0.00",
        feeUnpaid: "600.00",
        paymentDate: "2026-06-01",
        createdAt: "2026-01-01T00:00:00.000Z",
      }),
    ).toMatchObject({ feeToBePaid: "1000.00" });
  });
});

describe("notification schemas", () => {
  it("accepts the supported notification types and targets", () => {
    expect(
      studentNotificationSchema.parse({
        id: "notification-1",
        title: "Fees due",
        body: "A payment is due soon.",
        type: "warning",
        createdAt: "2026-06-01T00:00:00.000Z",
        target: "fees",
        targetId: null,
      }),
    ).toMatchObject({ type: "warning" });
  });

  it("rejects unknown notification types", () => {
    expect(
      studentNotificationSchema.safeParse({
        id: "notification-1",
        title: "Hello",
        body: "Body",
        type: "promo",
        createdAt: "2026-06-01T00:00:00.000Z",
        target: "fees",
        targetId: null,
      }).success,
    ).toBe(false);
  });

  it("validates push payload targets", () => {
    expect(
      pushNotificationDataSchema.parse({ target: "result", targetId: "exam-1" }),
    ).toEqual({ target: "result", targetId: "exam-1" });
    expect(
      pushNotificationDataSchema.parse({ target: "enrollment", targetId: "class-1" }),
    ).toEqual({ target: "enrollment", targetId: "class-1" });
    expect(
      pushNotificationDataSchema.safeParse({ target: "unknown" }).success,
    ).toBe(false);
  });
});
