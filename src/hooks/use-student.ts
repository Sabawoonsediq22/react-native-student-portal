import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { signOutStudent, unregisterStudentPushToken } from "@/lib/api";
import { clearSession } from "@/lib/auth";

export { useStudentMe } from "@/hooks/use-student-data";

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // Best effort: the server removes every token for this student.
      await unregisterStudentPushToken().catch(() => undefined);
      return signOutStudent();
    },
    onSettled: async () => {
      // Clear locally even when the network call fails.
      await clearSession();
      queryClient.clear();
      router.replace("/login");
    },
  });
}
