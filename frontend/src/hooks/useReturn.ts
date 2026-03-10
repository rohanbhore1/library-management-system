import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/axios';
import type { ReturnWithBook, ApiSuccess } from '../types';

interface ReturnInput {
  checkoutId: string;
  conditionNotes?: string;
}

export function useReturn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ReturnInput) => {
      const response = await api.post<ApiSuccess<{ checkout: ReturnWithBook }>>('/api/return', input);
      return response.data.data.checkout;
    },
    onSuccess: () => {
      // Invalidate both books (availableCopies changed) and user checkouts
      void queryClient.invalidateQueries({ queryKey: ['books'] });
      void queryClient.invalidateQueries({ queryKey: ['userCheckouts'] });
    },
  });
}
