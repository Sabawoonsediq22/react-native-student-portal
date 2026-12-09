import { ZodError } from "zod";
import { getToken } from "@/lib/auth";
import {
  attendanceRowSchema,
  authResponseSchema,
  errorResponseSchema,
  examHistoryItemSchema,
  examResultSchema,
  feeRowSchema,
  messageSchema,
  studentMeSchema,
  studentNotificationSchema,
} from "@/lib/validation";

// Set EXPO_PUBLIC_API_BASE_URL for a physical device or production build.
const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

/** A hung request should surface an error instead of spinning forever. */
const REQUEST_TIMEOUT_MS = 15_000;

/** Minimal parser contract so every endpoint validates its own response. */
type ResponseSchema<T> = { parse: (value: unknown) => T };

type RequestOptions = {
  method?: "GET" | "POST" | "DELETE";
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

/** Fetch with a hard timeout so a stalled connection cannot block the UI. */
async function fetchWithTimeout(
  url: string,
  init: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new ApiError("The request timed out. Please try again.", 0);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestOptions,
  schema: ResponseSchema<T>
): Promise<T> {
  const token = options.auth ? await getToken() : null;

  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Accept: "application/json",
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

  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ApiError("Unexpected response from the server", 0);
    }
    throw error;
  }
}

function withQuery(
  path: string,
  params: Record<string, string | undefined>
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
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

export function getStudentAttendance(range: {
  from?: string;
  to?: string;
} = {}) {
  return apiRequest(
    withQuery("/api/student/attendance", range),
    { auth: true },
    attendanceRowSchema.array()
  );
}

export function getStudentExams() {
  return apiRequest(
    "/api/student/exams",
    { auth: true },
    examHistoryItemSchema.array()
  );
}

export function getStudentExamResult(examId: string) {
  const encodedId = encodeURIComponent(examId);
  return apiRequest(
    `/api/student/exams/${encodedId}/result`,
    { auth: true },
    examResultSchema
  );
}

export function getStudentFees() {
  return apiRequest(
    "/api/student/fees",
    { auth: true },
    feeRowSchema.array()
  );
}

export function getStudentNotifications() {
  return apiRequest(
    "/api/student/notifications",
    { auth: true },
    studentNotificationSchema.array()
  );
}

export function registerPushToken(input: {
  token: string;
  platform: "ios" | "android";
}) {
  return apiRequest(
    "/api/student/push-token",
    { method: "POST", body: input, auth: true },
    messageSchema
  );
}

export function unregisterStudentPushToken() {
  return apiRequest(
    "/api/student/push-token",
    { method: "DELETE", auth: true },
    messageSchema
  );
}
