/** Shared TanStack Query client for server/cache state. */
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 min — offline-first friendly
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
