import { getToken } from "@/lib/auth";
import {
  authResponseSchema,
  errorResponseSchema,
  messageSchema,
  studentMeSchema,
} from "@/lib/validation";

// Set EXPO_PUBLIC_API_BASE_URL for a physical device or production build.
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

/** Minimal parser contract so every endpoint validates its own response. */
type ResponseSchema<T> = { parse: (value: unknown) => T };

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  auth?: boolean;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestOptions,
  schema: ResponseSchema<T>
): Promise<T> {
  const token = options.auth ? await getToken() : null;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsedError = errorResponseSchema.safeParse(data);
    throw new ApiError(
      parsedError.success ? parsedError.data.error : "Something went wrong",
      response.status
    );
  }

  return schema.parse(data);
}

/** Student ID + password — no OTP on this path. */
export function signInWithPassword(studentId: string, password: string) {
  return apiRequest(
    "/api/student/auth/password",
    { method: "POST", body: { studentId, password } },
    authResponseSchema
  );
}

export function sendStudentCode(email: string) {
  return apiRequest(
    "/api/student/auth/send-code",
    { method: "POST", body: { email } },
    messageSchema
  );
}

export function verifyStudentCode(email: string, code: string) {
  return apiRequest(
    "/api/student/auth/verify-code",
    { method: "POST", body: { email, code } },
    authResponseSchema
  );
}

export function signOutStudent() {
  return apiRequest(
    "/api/student/auth/sign-out",
    { method: "POST", auth: true },
    messageSchema
  );
}

export function getStudentMe() {
  return apiRequest("/api/student/me", { auth: true }, studentMeSchema);
}
