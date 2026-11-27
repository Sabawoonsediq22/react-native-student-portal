import type { z } from "zod";
import type { studentSchema } from "@/lib/validation";

export type Student = z.infer<typeof studentSchema>;

/** The only auth data the app keeps: a bearer token and the signed-in student. */
export type StudentSession = {
  token: string;
  expiresAt: string;
  student: Student;
};
