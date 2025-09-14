import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
const authQueryKeys = {
  auth: {
    verify: ["auth", "verify"] as const,
  },
};
// Check if user is authenticated
export function useAuthVerify() {
  return useQuery({
    queryKey: authQueryKeys.auth.verify,
    queryFn: async () => {
      const response = await fetch("/api/admin/verify");
      if (!response.ok) {
        throw new Error("Authentication failed");
      }
      return { isAuthenticated: true };
    },
    retry: false, // Don't retry auth failures
    staleTime: 5 * 60 * 1000, // Consider auth valid for 5 minutes
  });
}
// Login mutation
export function useLogin() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin");
  return useMutation({
    mutationFn: async ({
      username,
      password,
    }: {
      username: string;
      password: string;
    }) => {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        toast.error(t("invalidCredentials"));
        return null;
      }
      return result;
    },
    onSuccess: (data) => {
      // Only proceed if login was successful (data is not null)
      if (data) {
        // Invalidate auth verification to trigger refetch
        queryClient.invalidateQueries({ queryKey: authQueryKeys.auth.verify });
        toast.success(t("loginSuccess"));
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || t("loginFailed"));
    },
  });
}
// Logout mutation
export function useLogout() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin");
  return useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
      });
      // Don't throw on logout failure - always clear local state
      return response;
    },
    onSuccess: () => {
      // Clear auth cache
      queryClient.setQueryData(authQueryKeys.auth.verify, null);
      queryClient.invalidateQueries({ queryKey: authQueryKeys.auth.verify });
      toast.success(t("logoutSuccess"));
    },
    onError: () => {
      // Even on error, clear local auth state
      queryClient.setQueryData(authQueryKeys.auth.verify, null);
      queryClient.invalidateQueries({ queryKey: authQueryKeys.auth.verify });
    },
  });
}
// Clear storage mutation
export function useClearStorage() {
  return useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/clear-storage", {
        method: "POST",
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error("Failed to clear storage");
      }
      return result;
    },
    onSuccess: () => {
      toast.success("Storage cleared successfully!", {
        description: "All data has been reset to defaults.",
        duration: 3000,
      });
    },
    onError: () => {
      toast.error("Failed to clear storage");
    },
  });
}
