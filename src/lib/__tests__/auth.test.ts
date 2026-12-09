import * as SecureStore from "expo-secure-store";
import {
  clearSession,
  getStoredStudent,
  getToken,
  hasValidSession,
  saveSession,
} from "@/lib/auth";

// Secure Store is native-only; the session layer is tested against a stub.
jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const getItemAsync = SecureStore.getItemAsync as unknown as jest.Mock;
const setItemAsync = SecureStore.setItemAsync as unknown as jest.Mock;
const deleteItemAsync = SecureStore.deleteItemAsync as unknown as jest.Mock;

const TOKEN_KEY = "attendly.student.token";
const STUDENT_KEY = "attendly.student.profile";
const EXPIRES_AT_KEY = "attendly.student.expiresAt";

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

function mockStoredSession(token: string | null, expiresAt: string | null) {
  getItemAsync.mockImplementation((key: string) => {
    if (key === TOKEN_KEY) return Promise.resolve(token);
    if (key === EXPIRES_AT_KEY) return Promise.resolve(expiresAt);
    return Promise.resolve(null);
  });
}

beforeEach(() => {
  jest.resetAllMocks();
  getItemAsync.mockResolvedValue(null);
  setItemAsync.mockResolvedValue(undefined);
  deleteItemAsync.mockResolvedValue(undefined);
});

describe("saveSession", () => {
  it("writes the token, profile and expiry to secure storage", async () => {
    await saveSession({
      token: "token-123",
      expiresAt: "2026-12-31T00:00:00.000Z",
      student,
    });

    expect(setItemAsync).toHaveBeenCalledWith(TOKEN_KEY, "token-123");
    expect(setItemAsync).toHaveBeenCalledWith(
      STUDENT_KEY,
      JSON.stringify(student),
    );
    expect(setItemAsync).toHaveBeenCalledWith(
      EXPIRES_AT_KEY,
      "2026-12-31T00:00:00.000Z",
    );
  });
});

describe("getToken", () => {
  it("reads the stored token", async () => {
    getItemAsync.mockResolvedValue("token-123");
    await expect(getToken()).resolves.toBe("token-123");
    expect(getItemAsync).toHaveBeenCalledWith(TOKEN_KEY);
  });
});

describe("hasValidSession", () => {
  it("is false without a token", async () => {
    mockStoredSession(null, null);
    await expect(hasValidSession()).resolves.toBe(false);
  });

  it("treats a missing expiry as valid for legacy sessions", async () => {
    mockStoredSession("token-123", null);
    await expect(hasValidSession()).resolves.toBe(true);
  });

  it("treats an unreadable expiry as valid and leaves enforcement to the server", async () => {
    mockStoredSession("token-123", "not-a-date");
    await expect(hasValidSession()).resolves.toBe(true);
  });

  it("accepts a future expiry", async () => {
    mockStoredSession(
      "token-123",
      new Date(Date.now() + 60_000).toISOString(),
    );
    await expect(hasValidSession()).resolves.toBe(true);
  });

  it("rejects a past expiry", async () => {
    mockStoredSession(
      "token-123",
      new Date(Date.now() - 60_000).toISOString(),
    );
    await expect(hasValidSession()).resolves.toBe(false);
  });
});

describe("getStoredStudent", () => {
  it("returns a valid cached profile", async () => {
    getItemAsync.mockResolvedValue(JSON.stringify(student));
    await expect(getStoredStudent()).resolves.toEqual(student);
  });

  it("returns null when the cache is missing or malformed", async () => {
    getItemAsync.mockResolvedValue(null);
    await expect(getStoredStudent()).resolves.toBeNull();

    getItemAsync.mockResolvedValue("{not-json");
    await expect(getStoredStudent()).resolves.toBeNull();

    getItemAsync.mockResolvedValue(JSON.stringify({ id: "only-id" }));
    await expect(getStoredStudent()).resolves.toBeNull();
  });
});

describe("clearSession", () => {
  it("removes every stored session key", async () => {
    await clearSession();

    expect(deleteItemAsync).toHaveBeenCalledWith(TOKEN_KEY);
    expect(deleteItemAsync).toHaveBeenCalledWith(STUDENT_KEY);
    expect(deleteItemAsync).toHaveBeenCalledWith(EXPIRES_AT_KEY);
  });
});
