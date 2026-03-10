import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/axios';
import type { CheckoutWithRelations, ApiSuccess } from '../types';
import { AxiosError } from 'axios';

interface CheckoutInput {
  bookId: string;
  userEmail: string;
  dueDate: string;
}

export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CheckoutInput) => {
      const response = await api.post<ApiSuccess<{ checkout: CheckoutWithRelations }>>('/api/checkout', input);
      return response.data.data.checkout;
    },
    onSuccess: () => {
      // Invalidate both — books (availableCopies changed) and userCheckouts (active count changed)
      void queryClient.invalidateQueries({ queryKey: ['books'] });
      void queryClient.invalidateQueries({ queryKey: ['userCheckouts'] });
    },
    // Don't invalidate on error — no state changed, no need to refetch
    onError: (_error: AxiosError) => {
      // Callers handle error display — this hook just propagates the error
    },
  });
}
