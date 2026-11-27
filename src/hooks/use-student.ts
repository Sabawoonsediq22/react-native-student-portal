import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { getStudentMe, signOutStudent } from "@/lib/api";
import { clearSession } from "@/lib/auth";

/** The signed-in student's profile; the token comes from Secure Store. */
export function useStudentMe() {
  return useQuery({
    queryKey: ["student", "me"],
    queryFn: getStudentMe,
  });
}

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOutStudent,
    onSettled: async () => {
      // Clear locally even when the network call fails.
      await clearSession();
      queryClient.clear();
      router.replace("/(auth)/login");
    },
  });
}
