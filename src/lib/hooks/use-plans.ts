import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plan } from "@/lib/validations";
import { queryKeys } from "@/lib/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { 
  PLANS_STORAGE_KEY, 
  ADDED_PLANS_STORAGE_KEY, 
  DATA_UPDATED_KEY,
  getPlansFromLocalStorage,
  savePlansToLocalStorage,
  getPlanBySlugFromLocalStorage,
  deletePlanFromLocalStorage
} from "@/lib/browser-storage";


// Helper function to check for data updates in localStorage and get added plans
function checkForDataUpdates(): { updated: boolean; addedPlans: Plan[]; allPlans: Plan[] } {
  if (typeof window === 'undefined') return { updated: false, addedPlans: [], allPlans: [] };
  
  const dataUpdated = localStorage.getItem(DATA_UPDATED_KEY);
  let addedPlans: Plan[] = [];
  let allPlans: Plan[] = [];
  
  // Try to get all plans from local storage
  try {
    const storedPlans = localStorage.getItem(PLANS_STORAGE_KEY);
    if (storedPlans) {
      allPlans = JSON.parse(storedPlans);
    }
  } catch (error) {
    console.error('Error parsing all plans from localStorage:', error);
  }
  
  // Try to get added plans from local storage
  try {
    const storedAddedPlans = localStorage.getItem(ADDED_PLANS_STORAGE_KEY);
    if (storedAddedPlans) {
      addedPlans = JSON.parse(storedAddedPlans);
    }
  } catch (error) {
    console.error('Error parsing added plans from localStorage:', error);
  }
  
  if (dataUpdated === 'true') {
    // Clear the flag once we've detected it
    localStorage.removeItem(DATA_UPDATED_KEY);
    return { updated: true, addedPlans, allPlans };
  }
  
  return { updated: false, addedPlans, allPlans };
}

// Fetch all plans with optional search and tag filters
export function usePlans(query?: string, tag?: string) {
  const queryClient = useQueryClient();
  
  // Initialize React Query cache with localStorage data on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const plans = getPlansFromLocalStorage();
      queryClient.setQueryData([queryKeys.plans.all], plans);
    }
  }, [queryClient]);
  
  return useQuery({
    queryKey: [queryKeys.plans.all, query, tag],
    queryFn: () => {
      // Always get fresh data from localStorage
      let plans = getPlansFromLocalStorage();
      
      // Apply filters
      if (query) {
        plans = plans.filter(
          plan =>
            plan.title.toLowerCase().includes(query.toLowerCase()) ||
            plan.description.toLowerCase().includes(query.toLowerCase())
        );
      }
      if (tag) {
        plans = plans.filter(plan => plan.tags.includes(tag));
      }
      return plans;
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    staleTime: 0, // Always consider data stale to force refetch
  });
}

// Fetch a single plan by slug
export function usePlan(slug: string) {
  const queryClient = useQueryClient();
  
  // Initialize React Query cache with localStorage data on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && slug) {
      const plan = getPlanBySlugFromLocalStorage(slug);
      if (plan) {
        queryClient.setQueryData(queryKeys.plans.detail(slug), plan);
      }
    }
  }, [queryClient, slug]);
  
  return useQuery({
    queryKey: queryKeys.plans.detail(slug),
    queryFn: () => {
      // Always get fresh data from localStorage
      return getPlanBySlugFromLocalStorage(slug);
    },
    enabled: !!slug,
    staleTime: 0, // Always consider data stale to force refetch
  });
}

// Fetch all available tags
export function usePlanTags() {
  return useQuery({
    queryKey: queryKeys.plans.tags,
    queryFn: () => {
      // Get all plans from localStorage
      const plans = getPlansFromLocalStorage();
      
      // Extract unique tags
      const tagSet = new Set<string>();
      plans.forEach(plan => {
        if (Array.isArray(plan.tags)) {
          plan.tags.forEach(tag => {
            if (tag) tagSet.add(tag);
          });
        }
      });
      
      return Array.from(tagSet).sort();
    },
    staleTime: 0, // Always consider data stale to force refetch
  });
}

// Create a new plan (admin only)
export function useCreatePlan() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin");

  return useMutation({
    mutationFn: async (plan: Plan) => {
      const response = await fetch("/api/plans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(plan),
        credentials: "include", // Include cookies for authentication
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to create plan");
      }

      return data.data as Plan;
    },
    onSuccess: (data) => {
      // Get existing plans from localStorage
      const existingPlans = getPlansFromLocalStorage();
      
      // Add or update the plan
      const existingIndex = existingPlans.findIndex(p => p.slug === data.slug);
      if (existingIndex >= 0) {
        existingPlans[existingIndex] = data;
      } else {
        existingPlans.push(data);
      }
      
      // Save back to localStorage
      savePlansToLocalStorage(existingPlans);
      
      // Update React Query cache
      queryClient.setQueryData([queryKeys.plans.all], existingPlans);
      queryClient.setQueryData(queryKeys.plans.detail(data.slug), data);
      
      // Force refetch to update UI
      queryClient.invalidateQueries({ queryKey: [queryKeys.plans.all] });
      queryClient.refetchQueries({ queryKey: [queryKeys.plans.all] });
      
      toast.success(t("planCreateSuccess"));
    },
    onError: (error: Error) => {
      toast.error(error.message || t("planCreateError"));
    },
  });
}

// Update an existing plan (admin only)
export function useUpdatePlan() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin");

  return useMutation({
    mutationFn: async ({ slug, plan }: { slug: string; plan: Plan }) => {
      // First check if the plan exists
      const checkResponse = await fetch(`/api/plans/${slug}`, {
        method: "GET",
        credentials: "include",
      });
      
      // If plan doesn't exist, create it first
      if (checkResponse.status === 404) {
        const createResponse = await fetch(`/api/plans`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(plan),
          credentials: "include",
        });
        
        const createData = await createResponse.json();
        if (!createData.success) {
          throw new Error(createData.error || "Failed to create plan");
        }
        
        return createData.data as Plan;
      }
      
      // Otherwise, update the existing plan
      const response = await fetch(`/api/plans/${slug}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(plan),
        credentials: "include",
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || "Failed to update plan");
      }

      return data.data as Plan;
    },
    onSuccess: (data) => {
      // Get existing plans from localStorage
      const plans = getPlansFromLocalStorage();
      
      // Update the plan
      const existingIndex = plans.findIndex(p => p.slug === data.slug);
      if (existingIndex >= 0) {
        plans[existingIndex] = data;
      } else {
        plans.push(data);
      }
      
      // Save back to localStorage
      savePlansToLocalStorage(plans);
      
      // Update React Query cache
      queryClient.setQueryData([queryKeys.plans.all], plans);
      queryClient.setQueryData(queryKeys.plans.detail(data.slug), data);
      
      // Force refetch to update UI
      queryClient.invalidateQueries({ queryKey: [queryKeys.plans.all] });
      queryClient.refetchQueries({ queryKey: [queryKeys.plans.all] });
      
      toast.success(t("planUpdateSuccess"));
    },
    onError: (error: Error) => {
      toast.error(error.message || t("planUpdateError"));
    },
  });
}

// Delete a plan (admin only)
export function useDeletePlan() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin");

  return useMutation({
    mutationFn: async (slug: string) => {
      console.log("Deleting plan with slug:", slug);
      
      // First check if the plan exists before attempting to delete it
      const checkResponse = await fetch(`/api/plans/${slug}`);
      
      // If the plan doesn't exist in the API, remove it from the client cache only
      if (checkResponse.status === 404) {
        console.log("Plan not found in API, removing from client cache only");
        return { success: true, message: "Plan removed", dataUpdated: true, slug };
      }
      
      // If the plan exists, delete it via the API
      const response = await fetch(`/api/plans/${slug}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies for authentication
      });

      const data = await response.json();
      console.log("Delete API response:", data);

      if (!data.success) {
        throw new Error(data.error || "Failed to delete plan");
      }

      // Add the slug to the response data for use in onSuccess
      return { ...data, slug };
    },
    onSuccess: (data, slug) => {
      // Use the slug from the response data if available, otherwise use the parameter
      const planSlug = data.slug || slug;
      console.log("Plan deleted successfully, slug:", planSlug);
      
      // Delete from localStorage
      deletePlanFromLocalStorage(planSlug);
      
      // Update React Query cache
      const currentPlans = getPlansFromLocalStorage();
      queryClient.setQueryData([queryKeys.plans.all], currentPlans);
      queryClient.removeQueries({ queryKey: queryKeys.plans.detail(planSlug) });
      
      // Force refetch to update UI
      queryClient.invalidateQueries({ queryKey: [queryKeys.plans.all] });
      queryClient.refetchQueries({ queryKey: [queryKeys.plans.all] });
      
      toast.success(t("planDeleteSuccess"));
    },
    onError: (error: Error) => {
      toast.error(error.message || t("planDeleteError"));
    },
  });
}

// Toggle plan activation status
export function useTogglePlanActivation() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin");

  return useMutation({
    mutationFn: async ({
      slug,
      isActive,
    }: {
      slug: string;
      isActive: boolean;
    }) => {
      const response = await fetch(`/api/plans/${slug}/activate`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to toggle plan activation");
      }

      return data.data as Plan;
    },
    onSuccess: (data) => {
      // Invalidate plans queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: queryKeys.plans.all });
      
      // Immediately update the cache with the updated plan
      queryClient.setQueryData(
        queryKeys.plans.detail(data.slug),
        data
      );
      
      // Force refetch to ensure UI is updated
      queryClient.refetchQueries({ queryKey: queryKeys.plans.all });
      
      // Update the plan activation status in localStorage
      if (typeof window !== 'undefined') {
        // Set flag for backward compatibility
        localStorage.setItem(DATA_UPDATED_KEY, 'true');
        
        // Get current added plans and update the activation status
        try {
          const storedAddedPlans = localStorage.getItem(ADDED_PLANS_STORAGE_KEY);
          if (storedAddedPlans) {
            const addedPlans: Plan[] = JSON.parse(storedAddedPlans);
            const existingIndex = addedPlans.findIndex(p => p.slug === data.slug);
            
            if (existingIndex >= 0) {
              // Update the existing plan
              addedPlans[existingIndex] = {
                ...addedPlans[existingIndex],
                isActive: data.isActive
              };
              localStorage.setItem(ADDED_PLANS_STORAGE_KEY, JSON.stringify(addedPlans));
            }
          }
        } catch (error) {
          console.error('Error updating plan activation in localStorage:', error);
        }
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || t("planToggleError"));
    },
  });
}
