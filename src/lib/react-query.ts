import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0, // Set to 0 to always consider data stale and refetch
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: true, // Enable refetch on window focus
    },
    mutations: {
      retry: 1,
    },
  },
});

// Query keys for consistent cache management
export const queryKeys = {
  plans: {
    all: ['plans'] as const,
    search: (query?: string, tag?: string) => ['plans', 'search', { query, tag }] as const,
    detail: (slug: string) => ['plans', 'detail', slug] as const,
    tags: ['plans', 'tags'] as const,
  },
  subscription: {
    current: ['subscription', 'current'] as const,
    progress: (userId: string) => ['subscription', 'progress', userId] as const,
  },
  admin: {
    token: ['admin', 'token'] as const,
  },
} as const;
