import * as SecureStore from "expo-secure-store";
import { studentSchema } from "@/lib/validation";
import type { Student, StudentSession } from "@/types";

const TOKEN_KEY = "attendly.student.token";
const STUDENT_KEY = "attendly.student.profile";
const EXPIRES_AT_KEY = "attendly.student.expiresAt";

/** Session data is sensitive: Secure Store only, never AsyncStorage. */
export async function saveSession(session: StudentSession): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(TOKEN_KEY, session.token),
    SecureStore.setItemAsync(STUDENT_KEY, JSON.stringify(session.student)),
    SecureStore.setItemAsync(EXPIRES_AT_KEY, session.expiresAt),
  ]);
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

/**
 * True when a token is stored and its recorded expiry has not passed.
 * A missing or unreadable expiry is treated as valid; the server still
 * enforces the token, and the global 401 handler signs the student out.
 */
export async function hasValidSession(): Promise<boolean> {
  const [token, expiresAt] = await Promise.all([
    SecureStore.getItemAsync(TOKEN_KEY),
    SecureStore.getItemAsync(EXPIRES_AT_KEY),
  ]);

  if (!token) return false;
  if (!expiresAt) return true;

  const expiry = Date.parse(expiresAt);
  return Number.isNaN(expiry) || expiry > Date.now();
}

/** Returns null when the cached profile is missing or malformed. */
export async function getStoredStudent(): Promise<Student | null> {
  const raw = await SecureStore.getItemAsync(STUDENT_KEY);
  if (!raw) return null;

  try {
    const parsed = studentSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY),
    SecureStore.deleteItemAsync(STUDENT_KEY),
    SecureStore.deleteItemAsync(EXPIRES_AT_KEY),
  ]);
}
