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
