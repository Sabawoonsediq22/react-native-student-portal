import {
  focusManager,
  MutationCache,
  QueryCache,
  QueryClient,
} from "@tanstack/react-query";
import { router } from "expo-router";
import { AppState, Platform } from "react-native";
import { ApiError } from "@/lib/api";
import { clearSession } from "@/lib/auth";

/** 4xx responses are terminal; only network/5xx failures are worth retrying. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError) {
    // Schema and timeout errors (status 0) will not heal by retrying.
    return error.status >= 500 && failureCount < 2;
  }
  return failureCount < 2;
}

let handlingUnauthorized = false;

/** An expired or invalid token should drop the session and return to sign in. */
function handleUnauthorized(error: unknown): void {
  if (
    !(error instanceof ApiError) ||
    error.status !== 401 ||
    handlingUnauthorized
  ) {
    return;
  }

  handlingUnauthorized = true;
  void clearSession()
    .catch(() => undefined)
    .finally(() => {
      queryClient.clear();
      router.replace("/login");
      handlingUnauthorized = false;
    });
}

/** Shared cache for student-scoped server data. */
export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleUnauthorized }),
  mutationCache: new MutationCache({ onError: handleUnauthorized }),
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnReconnect: true,
      refetchOnWindowFocus: true,
    },
  },
});

/**
 * React Native has no window focus event, so map app foreground/background
 * transitions onto TanStack Query's focus manager.
 */
export function startQueryFocusTracking(): () => void {
  if (Platform.OS === "web") return () => {};

  const subscription = AppState.addEventListener("change", (status) => {
    focusManager.setFocused(status === "active");
  });
  return () => subscription.remove();
}
