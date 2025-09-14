import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/react-query";
import { useUpdateProgress } from "./use-subscription";
import { useTranslations } from "next-intl";

// Optimistic progress update hook
export function useOptimisticProgress() {
  const queryClient = useQueryClient();
  const updateProgressMutation = useUpdateProgress();
  const t = useTranslations("progress");

  const toggleProgress = async (
    moduleId: string,
    isCompleted: boolean,
    subscriptionId: string,
    params?: Record<string, unknown>
  ) => {
    const newCompleted = !isCompleted;

    // Store the previous state for potential rollback
    const previousData = queryClient.getQueryData(
      queryKeys.subscription.current
    );

    // 1. FIRST: Immediately update the UI optimistically
    queryClient.setQueryData(queryKeys.subscription.current, (oldData: unknown) => {
      if (!oldData || !Array.isArray(oldData)) return oldData;

      return (oldData as Array<{id?: string; progress?: Record<string, boolean>; [key: string]: unknown}>).map((subscription) => {
        // Target the specific subscription by ID
        if (subscriptionId && subscription.id === subscriptionId) {
          return {
            ...subscription,
            progress: {
              ...(subscription.progress || {}),
              [moduleId]: newCompleted,
            },
          };
        }
        // Fallback: match by moduleId presence if no subscriptionId
        if (
          !subscriptionId &&
          subscription.progress &&
          subscription.progress.hasOwnProperty(moduleId)
        ) {
          return {
            ...subscription,
            progress: {
              ...(subscription.progress || {}),
              [moduleId]: newCompleted,
            },
          };
        }
        return subscription;
      });
    });

    // 2. THEN: Make the API call with subscription ID
    try {
      await updateProgressMutation.mutateAsync({
        moduleId,
        completed: newCompleted,
        subscriptionId: subscriptionId,
        ...params,
      });

      // 3. SUCCESS: Show success toast and let React Query refetch to sync with server
      toast.success(
        newCompleted ? t("moduleCompleted") : t("moduleInProgress")
      );

      // Force a refetch to ensure UI is in sync with server
      queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.current,
      });
    } catch (_error: unknown) {
      // 4. ERROR: Rollback to previous state
      queryClient.setQueryData(queryKeys.subscription.current, previousData);

      // Show error toast
      toast.error(t("updateError"));
    }
  };

  return {
    toggleProgress,
    isUpdating: updateProgressMutation.isPending,
  };
}
