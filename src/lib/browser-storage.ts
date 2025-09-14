// src/lib/browser-storage.ts
import { Plan, Subscription } from './validations';

// Constants for localStorage keys
export const PLANS_STORAGE_KEY = 'jeel-pay-plans';
export const ADDED_PLANS_STORAGE_KEY = 'jeel-pay-added-plans';
export const DATA_UPDATED_KEY = 'jeel-pay-data-updated';
export const SUBSCRIPTIONS_STORAGE_KEY = 'jeel-pay-subscriptions';

// Helper to get all plans from localStorage
export function getPlansFromLocalStorage(): Plan[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const storedPlans = localStorage.getItem(PLANS_STORAGE_KEY);
    if (storedPlans) {
      return JSON.parse(storedPlans);
    }
    
    // If no plans in main storage, check added plans
    const addedPlans = localStorage.getItem(ADDED_PLANS_STORAGE_KEY);
    if (addedPlans) {
      return JSON.parse(addedPlans);
    }
  } catch (error) {
    console.error('Error reading plans from localStorage:', error);
  }
  
  return [];
}

// Helper to save plans to localStorage
export function savePlansToLocalStorage(plans: Plan[]): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plans));
    
    // Also update added plans (non-default plans)
    localStorage.setItem(ADDED_PLANS_STORAGE_KEY, JSON.stringify(plans));
    
    // Set data updated flag
    localStorage.setItem(DATA_UPDATED_KEY, 'true');
  } catch (error) {
    console.error('Error saving plans to localStorage:', error);
  }
}

// Helper to get a single plan by slug
export function getPlanBySlugFromLocalStorage(slug: string): Plan | undefined {
  const plans = getPlansFromLocalStorage();
  return plans.find(plan => plan.slug === slug);
}

// Helper to delete a plan from localStorage
export function deletePlanFromLocalStorage(slug: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const plans = getPlansFromLocalStorage();
    const filteredPlans = plans.filter(plan => plan.slug !== slug);
    savePlansToLocalStorage(filteredPlans);
  } catch (error) {
    console.error('Error deleting plan from localStorage:', error);
  }
}

// Helper to get subscriptions from localStorage
export function getSubscriptionsFromLocalStorage(): Subscription[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const storedSubscriptions = localStorage.getItem(SUBSCRIPTIONS_STORAGE_KEY);
    if (storedSubscriptions) {
      return JSON.parse(storedSubscriptions);
    }
  } catch (error) {
    console.error('Error reading subscriptions from localStorage:', error);
  }
  
  return [];
}

// Helper to save subscriptions to localStorage
export function saveSubscriptionsToLocalStorage(subscriptions: Subscription[]): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify(subscriptions));
  } catch (error) {
    console.error('Error saving subscriptions to localStorage:', error);
  }
}

// Helper to add a subscription to localStorage
export function addSubscriptionToLocalStorage(subscription: Subscription): void {
  if (typeof window === 'undefined') return;
  
  try {
    const subscriptions = getSubscriptionsFromLocalStorage();
    const existingIndex = subscriptions.findIndex(s => s.id === subscription.id);
    
    if (existingIndex >= 0) {
      subscriptions[existingIndex] = subscription;
    } else {
      subscriptions.push(subscription);
    }
    
    saveSubscriptionsToLocalStorage(subscriptions);
  } catch (error) {
    console.error('Error adding subscription to localStorage:', error);
  }
}
