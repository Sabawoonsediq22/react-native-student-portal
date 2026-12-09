import {
  ApiError,
  getStudentAttendance,
  getStudentFees,
  getStudentMe,
  signInWithPassword,
} from "@/lib/api";

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(() => Promise.resolve("session-token")),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const fetchMock = jest.fn();

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response;
}

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(() => {
  jest.useRealTimers();
});

describe("apiRequest", () => {
  it("adds the auth header and validates the response", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        student: {
          id: "student-1",
          studentId: "STU-0001",
          name: "Ada Lovelace",
          fatherName: "Byron",
          phone: null,
          gender: "female",
          email: "ada@example.com",
          avatar: null,
        },
        classes: [],
      }),
    );

    const me = await getStudentMe();

    expect(me.student.name).toBe("Ada Lovelace");
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer session-token",
    );
  });

  it("serializes the request body for POST calls", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        token: "token",
        expiresAt: "2026-12-31T00:00:00.000Z",
        student: {
          id: "student-1",
          studentId: null,
          name: "Ada Lovelace",
          fatherName: "Byron",
          phone: null,
          gender: "female",
          email: null,
          avatar: null,
        },
      }),
    );

    await signInWithPassword("STU-0001", "secret");

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe("POST");
    expect(init.body).toBe(JSON.stringify({
      studentId: "STU-0001",
      password: "secret",
    }));
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json",
    );
  });

  it("builds a query string only from provided values", async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));

    await getStudentAttendance({ from: "2026-06-01", to: undefined });

    const [url] = fetchMock.mock.calls[0] as [string];
    expect(url).toContain("/api/student/attendance?from=2026-06-01");
    expect(url).not.toContain("to=");
  });

  it("surfaces the server error message and status", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: "Invalid credentials" }, 401),
    );

    await expect(signInWithPassword("STU-0001", "wrong")).rejects.toMatchObject({
      constructor: ApiError,
      message: "Invalid credentials",
      status: 401,
    });
  });

  it("uses a safe fallback when the error body is not JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.reject(new Error("not json")),
    } as unknown as Response);

    await expect(getStudentFees()).rejects.toMatchObject({
      message: "Something went wrong",
      status: 500,
    });
  });

  it("reports schema mismatches as an unexpected response", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ nope: true }));

    await expect(getStudentMe()).rejects.toMatchObject({
      message: "Unexpected response from the server",
      status: 0,
    });
  });

  it("aborts a request that exceeds the timeout", async () => {
    jest.useFakeTimers();

    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () =>
            reject(new Error("aborted")),
          );
        }),
    );

    const assertion = expect(getStudentMe()).rejects.toMatchObject({
      message: "The request timed out. Please try again.",
      status: 0,
    });
    await jest.advanceTimersByTimeAsync(15_000);
    await assertion;
  });
});
