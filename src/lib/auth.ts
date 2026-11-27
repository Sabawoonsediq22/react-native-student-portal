import * as SecureStore from "expo-secure-store";
import { studentSchema } from "@/lib/validation";
import type { Student, StudentSession } from "@/types";

const TOKEN_KEY = "attendly.student.token";
const STUDENT_KEY = "attendly.student.profile";

/** Session data is sensitive: Secure Store only, never AsyncStorage. */
export async function saveSession(session: StudentSession): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, session.token);
  await SecureStore.setItemAsync(STUDENT_KEY, JSON.stringify(session.student));
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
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
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(STUDENT_KEY);
}
