import { Plan, Subscription } from "@/lib/validations";
const DEFAULT_SUBSCRIPTIONS: Subscription[] = [];
// Constants for local storage keys
const PLANS_STORAGE_KEY = "jeel-pay-plans";
const SUBSCRIPTIONS_STORAGE_KEY = "jeel-pay-subscriptions";
const ADDED_PLANS_STORAGE_KEY = "jeel-pay-added-plans";
// Function to get plans data from either localStorage or server-side store
const getPlansData = (): Plan[] => {
  try {
    // In production environment, always return default data for server components
    // This ensures consistent behavior between server and client rendering
    if (
      process.env.NODE_ENV === "production" &&
      typeof window === "undefined"
    ) {
      return [];
    }
    // Try to get from localStorage first (client-side)
    if (typeof window !== "undefined") {
      // Always check for added plans first
      const addedPlans = (() => {
        try {
          const storedAddedPlans = localStorage.getItem(
            ADDED_PLANS_STORAGE_KEY
          );
          if (storedAddedPlans) {
            return JSON.parse(storedAddedPlans) as Plan[];
          }
        } catch (error) {
          console.error("Error getting added plans from local storage:", error);
        }
        return [];
      })();
      // Get stored plans if available
      const storedPlans = localStorage.getItem(PLANS_STORAGE_KEY);
      if (storedPlans) {
        const parsedPlans = JSON.parse(storedPlans);
        // If we have added plans, make sure they're included in the stored plans
        if (addedPlans.length > 0) {
          // Create a map of existing plans for quick lookup
          const existingPlansMap = new Map(
            parsedPlans.map((plan: Plan) => [plan.slug, plan])
          );
          // Add any missing plans from addedPlans
          addedPlans.forEach((plan: Plan) => {
            if (!existingPlansMap.has(plan.slug)) {
              parsedPlans.push(plan);
            }
          });
          // Update localStorage with the merged plans
          localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(parsedPlans));
        }
        return parsedPlans;
      }
      // If no stored plans but we have added plans, combine them with default plans
      if (addedPlans.length > 0) {
        const combinedPlans = [...addedPlans];
        // Store the combined plans in localStorage
        localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(combinedPlans));
        return combinedPlans;
      }
    }
    // Fall back to default plans
    return [];
  } catch (error) {
    console.error("Error getting plans data:", error);
    return [];
  }
};
// Function to get subscriptions data from either localStorage or server-side store
const getSubscriptionsData = (): Subscription[] => {
  try {
    // In production environment, always return default data for server components
    // This ensures consistent behavior between server and client rendering
    if (
      process.env.NODE_ENV === "production" &&
      typeof window === "undefined"
    ) {
      return DEFAULT_SUBSCRIPTIONS;
    }
    // Try to get from localStorage first (client-side)
    if (typeof window !== "undefined") {
      const storedSubscriptions = localStorage.getItem(
        SUBSCRIPTIONS_STORAGE_KEY
      );
      if (storedSubscriptions) {
        return JSON.parse(storedSubscriptions);
      }
    }
    // Fall back to default subscriptions
    return DEFAULT_SUBSCRIPTIONS;
  } catch (error) {
    console.error("Error getting subscriptions data:", error);
    return DEFAULT_SUBSCRIPTIONS;
  }
};
function savePlansData(plans: Plan[]): void {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plans));
    }
  } catch (error) {
    console.error("Error saving plans data:", error);
  }
}
// Function to save subscriptions data to localStorage
const saveSubscriptionsData = (subscriptions: Subscription[]): void => {
  try {
    // Update localStorage if available (client-side)
    if (typeof window !== "undefined") {
      localStorage.setItem(
        SUBSCRIPTIONS_STORAGE_KEY,
        JSON.stringify(subscriptions)
      );
    }
  } catch (error) {
    console.error("Error saving subscriptions data:", error);
  }
};
// Server-side storage utilities
export class ServerStorage {
  // Plans management
  static async getPlans(): Promise<Plan[]> {
    return [...getPlansData()];
  }
  // Clear storage method
  static async clearStorage(): Promise<void> {
    savePlansData([]);
    saveSubscriptionsData([]);
  }
  static async setPlans(plans: Plan[]): Promise<void> {
    savePlansData([...plans]);
  }
  static async getPlanBySlug(slug: string): Promise<Plan | null> {
    const plans = await this.getPlans();
    const foundPlan = plans.find((plan) => plan.slug === slug) || null;
    return foundPlan;
  }
  static async addPlan(plan: Plan): Promise<void> {
    try {
      const plans = await this.getPlans();
      const existingIndex = plans.findIndex((p) => p.slug === plan.slug);
      if (existingIndex >= 0) {
        plans[existingIndex] = plan;
      } else {
        plans.push(plan);
      }
      await this.setPlans(plans);
    } catch (error) {
      console.error("Error in ServerStorage.addPlan:", error);
      throw error;
    }
  }
  static async updatePlan(slug: string, updatedPlan: Plan): Promise<boolean> {
    const plans = await this.getPlans();
    const index = plans.findIndex((plan) => plan.slug === slug);
    if (index >= 0) {
      plans[index] = updatedPlan;
      await this.setPlans(plans);
      return true;
    }
    return false;
  }
  static async deletePlan(slug: string): Promise<boolean> {
    const plans = await this.getPlans();
    const filteredPlans = plans.filter((plan) => plan.slug !== slug);

    // Even if the plan is not found (filteredPlans.length === plans.length),
    // we'll still update the plans to ensure consistency
    await this.setPlans(filteredPlans);
    
    // Also remove related subscriptions
    if (typeof window !== 'undefined') {
      try {
        const storedSubscriptions = localStorage.getItem(SUBSCRIPTIONS_STORAGE_KEY);
        if (storedSubscriptions) {
          const subscriptions = JSON.parse(storedSubscriptions) as Subscription[];
          const updatedSubscriptions = subscriptions.filter(
            (sub) => sub.planId !== slug
          );
          localStorage.setItem(
            SUBSCRIPTIONS_STORAGE_KEY,
            JSON.stringify(updatedSubscriptions)
          );
        }
      } catch (error) {
        console.error("Error updating subscriptions after plan deletion:", error);
      }
    }
    
    // Always return true since the end result is the same - the plan is not in our storage
    return true;
  }
  // Search and filter utilities
  static async searchPlans(query: string, tag?: string): Promise<Plan[]> {
    const plans = await this.getPlans();
    return plans.filter((plan) => {
      const matchesQuery =
        !query ||
        plan.title.toLowerCase().includes(query.toLowerCase()) ||
        plan.description.toLowerCase().includes(query.toLowerCase());
      const matchesTag = !tag || plan.tags.includes(tag);
      return matchesQuery && matchesTag;
    });
  }

  static async getAllTags(): Promise<string[]> {
    const plans = await this.getPlans();
    const tags = new Set<string>();

    plans.forEach((plan) => {
      if (Array.isArray(plan.tags)) {
        plan.tags.forEach((tag) => {
          if (typeof tag === 'string') {
            tags.add(tag);
          }
        });
      }
    });

    return Array.from(tags).sort();
  }
  // Subscriptions management
  static async getSubscriptions(): Promise<Subscription[]> {
    return [...getSubscriptionsData()];
  }
  static async setSubscriptions(subscriptions: Subscription[]): Promise<void> {
    saveSubscriptionsData([...subscriptions]);
  }
  static async addSubscription(subscription: Subscription): Promise<void> {
    const subscriptions = await this.getSubscriptions();
    const existingIndex = subscriptions.findIndex(
      (sub) =>
        sub.userId === subscription.userId && sub.planId === subscription.planId
    );
    if (existingIndex >= 0) {
      subscriptions[existingIndex] = subscription;
    } else {
      subscriptions.push(subscription);
    }
    await this.setSubscriptions(subscriptions);
  }
}
// Helper functions
export function findPlanBySlug(slug: string): Plan | undefined {
  return getPlansData().find((plan) => plan.slug === slug);
}
// Get added plans (non-default plans)
export function getAddedPlans(): Plan[] {
  if (typeof window !== "undefined") {
    try {
      const storedAddedPlans = localStorage.getItem(ADDED_PLANS_STORAGE_KEY);
      if (storedAddedPlans) {
        return JSON.parse(storedAddedPlans) as Plan[];
      }
    } catch (error) {
      console.error("Error getting added plans from local storage:", error);
    }
    return []; // Return empty array instead of null
  }
  return []; // Return empty array when window is undefined
}
export function findPlanById(id: string): Plan | undefined {
  return getPlansData().find((plan) => plan.slug === id);
}
export function searchPlans(query?: string, tag?: string): Plan[] {
  let filteredPlans = [...getPlansData()];
  if (query) {
    const lowerQuery = query.toLowerCase();
    filteredPlans = filteredPlans.filter(
      (plan) =>
        plan.title.toLowerCase().includes(lowerQuery) ||
        plan.description.toLowerCase().includes(lowerQuery)
    );
  }
  if (tag) {
    filteredPlans = filteredPlans.filter((plan) =>
      plan.tags.includes(tag.toLowerCase())
    );
  }
  return filteredPlans;
}
export function getUserSubscriptions(
  userId: string = "default-user"
): Subscription[] {
  const userSubs = getSubscriptionsData().filter(
    (sub) => sub.userId === userId
  );
  return userSubs;
}
export function getUserSubscription(
  userId: string = "default-user"
): Subscription | undefined {
  const subscriptions = getUserSubscriptions(userId);
  return subscriptions[0]; // Return first subscription for backward compatibility
}
export function getUserSubscriptionByPlan(
  userId: string = "default-user",
  planId: string
): Subscription | undefined {
  return getSubscriptionsData().find(
    (sub) => sub.userId === userId && sub.planId === planId
  );
}
export function createSubscription(
  planId: string,
  userId: string = "default-user"
): Subscription {
  // Get current subscriptions from data access function
  const currentSubscriptions = getSubscriptionsData();
  // Check if user already has this specific plan subscription
  const existingIndex = currentSubscriptions.findIndex(
    (sub) => sub.userId === userId && sub.planId === planId
  );
  if (existingIndex !== -1) {
    return currentSubscriptions[existingIndex];
  }
  const plan = findPlanById(planId);
  if (!plan) {
    throw new Error("Plan not found");
  }
  const subscription: Subscription = {
    id: `sub-${Date.now()}`,
    planId,
    userId,
    subscribedAt: new Date().toISOString(),
    progress: {},
  };
  // Initialize progress for all modules
  plan.modules.forEach((module) => {
    subscription.progress[module.id] = false;
  });
  // Add to current subscriptions
  const updatedSubscriptions = [...currentSubscriptions, subscription];
  // Save to local storage
  if (typeof window !== "undefined") {
    localStorage.setItem(
      SUBSCRIPTIONS_STORAGE_KEY,
      JSON.stringify(updatedSubscriptions)
    );
  } else {
    // Fallback to DEFAULT_SUBSCRIPTIONS
    DEFAULT_SUBSCRIPTIONS.push(subscription);
  }
  return subscription;
}
export function updateProgress(
  userId: string = "default-user",
  moduleId: string,
  completed: boolean,
  subscriptionId?: string
): boolean {
  // Get current subscriptions from data access function
  const currentSubscriptions = getSubscriptionsData();
  let subscription: Subscription | undefined;
  let subscriptionIndex = -1;
  if (subscriptionId) {
    // Target specific subscription by ID
    subscriptionIndex = currentSubscriptions.findIndex(
      (sub) => sub.id === subscriptionId && sub.userId === userId
    );
  } else {
    // Fallback: find subscription that contains this moduleId
    subscriptionIndex = currentSubscriptions.findIndex(
      (sub) => sub.userId === userId && sub.progress.hasOwnProperty(moduleId)
    );
  }
  if (subscriptionIndex >= 0) {
    subscription = currentSubscriptions[subscriptionIndex];
  }
  if (!subscription) {
    return false;
  }
  // Create a new subscription object with updated progress
  const updatedSubscription = {
    ...subscription,
    progress: {
      ...subscription.progress,
      [moduleId]: completed,
    },
  };
  // Update the subscription in the array
  const updatedSubscriptions = [...currentSubscriptions];
  updatedSubscriptions[subscriptionIndex] = updatedSubscription;
  // Save to local storage
  if (typeof window !== "undefined") {
    localStorage.setItem(
      SUBSCRIPTIONS_STORAGE_KEY,
      JSON.stringify(updatedSubscriptions)
    );
  } else {
    // Fallback to DEFAULT_SUBSCRIPTIONS
    DEFAULT_SUBSCRIPTIONS[subscriptionIndex] = updatedSubscription;
  }
  return true;
}
export function addPlan(plan: Plan): void {
  const currentPlans = getPlansData();
  const updatedPlans = [...currentPlans, plan];
  // Save to local storage
  if (typeof window !== "undefined") {
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(updatedPlans));
  }
  // Also update the added plans in local storage separately
  if (typeof window !== "undefined") {
    const addedPlans = (() => {
      try {
        const storedAddedPlans = localStorage.getItem(ADDED_PLANS_STORAGE_KEY);
        if (storedAddedPlans) {
          return JSON.parse(storedAddedPlans) as Plan[];
        }
      } catch (error) {
        console.error("Error getting added plans from local storage:", error);
      }
      return [];
    })();
    if (!addedPlans.some((p) => p.slug === plan.slug)) {
      addedPlans.push(plan);
      localStorage.setItem(ADDED_PLANS_STORAGE_KEY, JSON.stringify(addedPlans));
    }
  }
}
export function updatePlan(slug: string, updatedPlan: Plan): boolean {
  const currentPlans = getPlansData();
  const index = currentPlans.findIndex((plan) => plan.slug === slug);
  if (index === -1) {
    return false;
  }
  const updatedPlans = [...currentPlans];
  updatedPlans[index] = updatedPlan;
  // Save to local storage
  if (typeof window !== "undefined") {
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(updatedPlans));
  }
  // Also update the added plans in local storage separately
  if (typeof window !== "undefined") {
    const addedPlans = (() => {
      try {
        const storedAddedPlans = localStorage.getItem(ADDED_PLANS_STORAGE_KEY);
        if (storedAddedPlans) {
          return JSON.parse(storedAddedPlans) as Plan[];
        }
      } catch (error) {
        console.error("Error getting added plans from local storage:", error);
      }
      return [];
    })();
    const addedPlanIndex = addedPlans.findIndex((p) => p.slug === slug);
    if (addedPlanIndex !== -1) {
      addedPlans[addedPlanIndex] = updatedPlan;
      localStorage.setItem(ADDED_PLANS_STORAGE_KEY, JSON.stringify(addedPlans));
    } else {
      addedPlans.push(updatedPlan);
      localStorage.setItem(ADDED_PLANS_STORAGE_KEY, JSON.stringify(addedPlans));
    }
  }
  return true;
}
export function deletePlan(slug: string): boolean {
  const currentPlans = getPlansData();
  const index = currentPlans.findIndex((plan) => plan.slug === slug);
  // Even if the plan is not found in the current plans, we'll still try to remove it from local storage
  // This ensures we clean up any potential references to the plan
  if (index !== -1) {
    const updatedPlans = [...currentPlans];
    updatedPlans.splice(index, 1);
    // Save to local storage
    if (typeof window !== "undefined") {
      localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(updatedPlans));
    }
  }
  // Always update the added plans in local storage to ensure consistency
  if (typeof window !== "undefined") {
    const addedPlans = (() => {
      try {
        const storedAddedPlans = localStorage.getItem(ADDED_PLANS_STORAGE_KEY);
        if (storedAddedPlans) {
          return JSON.parse(storedAddedPlans) as Plan[];
        }
      } catch (error) {
        console.error("Error getting added plans from local storage:", error);
      }
      return [];
    })();
    const filteredAddedPlans = addedPlans.filter((p) => p.slug !== slug);
    localStorage.setItem(
      ADDED_PLANS_STORAGE_KEY,
      JSON.stringify(filteredAddedPlans)
    );
    
    // Also remove related subscriptions
    try {
      const storedSubscriptions = localStorage.getItem(SUBSCRIPTIONS_STORAGE_KEY);
      if (storedSubscriptions) {
        const subscriptions = JSON.parse(storedSubscriptions) as Subscription[];
        const updatedSubscriptions = subscriptions.filter(
          (sub) => sub.planId !== slug
        );
        localStorage.setItem(
          SUBSCRIPTIONS_STORAGE_KEY,
          JSON.stringify(updatedSubscriptions)
        );
      }
    } catch (error) {
      console.error("Error updating subscriptions after plan deletion:", error);
    }
  }
  // Return true regardless of whether the plan was found
  // This is because the end result is the same - the plan is not in our storage
  return true;
}
export function getAllTags(): string[] {
  const tagSet = new Set<string>();
  const currentPlans = getPlansData();
  currentPlans.forEach((plan) => {
    plan.tags.forEach((tag) => {
      if (tag) tagSet.add(tag);
    });
  });
  return Array.from(tagSet).sort();
}
