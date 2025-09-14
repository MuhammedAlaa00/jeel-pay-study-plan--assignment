import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Subscription } from "@/lib/validations";
import { queryKeys } from "@/lib/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { addSubscriptionToLocalStorage, getSubscriptionsFromLocalStorage, saveSubscriptionsToLocalStorage } from "@/lib/browser-storage";

// Fetch current user subscriptions (now returns array)
export function useSubscriptions() {
  const queryClient = useQueryClient();
  
  // Initialize React Query cache with localStorage data on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const subscriptions = getSubscriptionsFromLocalStorage();
      queryClient.setQueryData(queryKeys.subscription.current, subscriptions);
    }
  }, [queryClient]);
  
  return useQuery({
    queryKey: queryKeys.subscription.current,
    queryFn: async () => {
      try {
        // Try to get from API first
        const response = await fetch("/api/me");
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
          return data.data as Subscription[];
        }
      } catch (error) {
        console.error("Error fetching subscriptions from API:", error);
      }
      
      // If API fails or returns empty, get from localStorage
      if (typeof window !== 'undefined') {
        return getSubscriptionsFromLocalStorage();
      }
      
      return [];
    },
    staleTime: 0, // Always consider data stale to force refetch
  });
}

// Fetch current user subscription (backward compatibility - returns first subscription)
export function useSubscription() {
  const { data: subscriptions, ...rest } = useSubscriptions();
  return {
    ...rest,
    data: subscriptions && subscriptions.length > 0 ? subscriptions[0] : null,
  };
}

// Subscribe to a plan
export function useSubscribe() {
  const queryClient = useQueryClient();
  const t = useTranslations("subscription");

  return useMutation({
    mutationFn: async (planId: string) => {
      // Get the plan from localStorage to send to the API
      let plan = null;
      if (typeof window !== 'undefined') {
        try {
          const storedPlans = localStorage.getItem('jeel-pay-plans');
          if (storedPlans) {
            const plans = JSON.parse(storedPlans);
            plan = plans.find((p: any) => p.slug === planId);
          }
          
          // If not found in main storage, check added plans
          if (!plan) {
            const addedPlans = localStorage.getItem('jeel-pay-added-plans');
            if (addedPlans) {
              const plans = JSON.parse(addedPlans);
              plan = plans.find((p: any) => p.slug === planId);
            }
          }
        } catch (error) {
          console.error('Error getting plan from localStorage:', error);
        }
      }
      
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planId, plan }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to subscribe");
      }

      return data.data as Subscription;
    },
    onSuccess: (subscription) => {
      // Save subscription to localStorage
      addSubscriptionToLocalStorage(subscription);
      
      // Invalidate subscription query to refetch data
      queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.current,
      });
      toast.success(t("subscribeSuccess"));
    },
    onError: (error: Error) => {
      toast.error(error.message || t("subscribeError"));
    },
  });
}

// Update progress for a module
export function useUpdateProgress() {
  const queryClient = useQueryClient();
  const t = useTranslations("subscription");

  return useMutation({
    mutationFn: async ({
      moduleId,
      completed,
      subscriptionId,
    }: {
      moduleId: string;
      completed: boolean;
      subscriptionId?: string;
    }) => {
      // Get client subscription from localStorage if available
      let clientSubscription = null;
      if (typeof window !== 'undefined') {
        try {
          const storedSubscriptions = getSubscriptionsFromLocalStorage();
          if (subscriptionId) {
            clientSubscription = storedSubscriptions.find(s => s.id === subscriptionId);
          } else if (storedSubscriptions.length > 0) {
            // If no specific subscription ID, use the first one
            clientSubscription = storedSubscriptions[0];
          }
        } catch (error) {
          console.error('Error getting subscription from localStorage:', error);
        }
      }

      const response = await fetch("/api/progress", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ moduleId, completed, subscriptionId, clientSubscription }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to update progress");
      }

      // If API indicates we should update locally
      if (data.useClientUpdate && clientSubscription) {
        // Update progress in localStorage
        if (typeof window !== 'undefined') {
          try {
            const subscriptions = getSubscriptionsFromLocalStorage();
            const subscriptionIndex = subscriptions.findIndex(s => 
              s.id === (subscriptionId || clientSubscription.id)
            );
            
            if (subscriptionIndex >= 0) {
              // Update the progress for this module
              subscriptions[subscriptionIndex].progress[moduleId] = completed;
              saveSubscriptionsToLocalStorage(subscriptions);
            }
          } catch (error) {
            console.error('Error updating progress in localStorage:', error);
          }
        }
      }

      return data;
    },
    onSuccess: () => {
      // Invalidate subscription query to refetch updated progress
      queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.current,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || t("updateProgressError"));
    },
  });
}
