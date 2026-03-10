import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import type { ActiveCheckoutItem, ApiSuccess } from '../types';

export function useUserCheckouts(email: string | null) {
  return useQuery({
    queryKey: ['userCheckouts', email],
    queryFn: async ({ signal }) => {
      if (!email) return [];

      const response = await api.get<ApiSuccess<{ checkouts: ActiveCheckoutItem[] }>>(
        `/api/checkouts/${encodeURIComponent(email)}`,
        { signal },
      );
      return response.data.data.checkouts;
    },
    // Don't query when there's no email — there's nothing to look up
    enabled: Boolean(email),
    staleTime: 10_000,
  });
}
