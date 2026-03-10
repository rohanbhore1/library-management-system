import { useInfiniteQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import type { Genre, BooksResponse, ApiSuccess } from '../types';
import { PAGE_SIZE } from '../constants';

interface UseBooksParams {
  genre?: Genre;
  search?: string;
}

export function useBooks({ genre, search }: UseBooksParams = {}) {
  return useInfiniteQuery({
    queryKey: ['books', { genre, search }],
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        limit: String(PAGE_SIZE),
      });

      if (genre) params.set('genre', genre);
      if (search?.trim()) params.set('search', search.trim());

      const response = await api.get<ApiSuccess<BooksResponse>>(`/api/books?${params.toString()}`, {
        signal, // Lets React Query cancel the request when the component unmounts or query changes
      });

      return response.data.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      // Return undefined when there are no more pages — React Query uses this
      // to know whether to show the "load more" trigger
      return lastPage.pagination.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined;
    },
    staleTime: 30_000, // Book catalog doesn't change often — 30s freshness is fine
  });
}
