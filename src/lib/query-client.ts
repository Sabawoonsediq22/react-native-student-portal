import { QueryClient } from "@tanstack/react-query";

/** Shared cache for student-scoped server data. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});
