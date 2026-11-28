import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { signOutStudent } from "@/lib/api";
import { clearSession } from "@/lib/auth";

export { useStudentMe } from "@/hooks/use-student-data";

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOutStudent,
    onSettled: async () => {
      // Clear locally even when the network call fails.
      await clearSession();
      queryClient.clear();
      router.replace("/login");
    },
  });
}
