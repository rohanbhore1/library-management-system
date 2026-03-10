import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { act } from 'react';
import ReturnPage from '../pages/ReturnPage';
import { useSessionStore } from '../store/sessionStore';
import type { ActiveCheckoutItem } from '../types';

// Mock the hooks to avoid real API calls in unit tests
vi.mock('../hooks/useUserCheckouts');
vi.mock('../hooks/useReturn');

import { useUserCheckouts } from '../hooks/useUserCheckouts';
import { useReturn } from '../hooks/useReturn';

function makeCheckoutItem(overrides: Partial<ActiveCheckoutItem> = {}): ActiveCheckoutItem {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 7);

  return {
    checkout: {
      id: 'checkout-1',
      userId: 'user-1',
      bookId: 'book-1',
      checkedOutAt: new Date().toISOString(),
      dueDate: dueDate.toISOString(),
      returnedAt: null,
      conditionNotes: null,
      status: 'ACTIVE',
      book: {
        id: 'book-1',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        isbn: '9780132350884',
        genre: 'TECHNOLOGY',
        description: 'About code',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/test-M.jpg',
        totalCopies: 3,
        availableCopies: 2,
        createdAt: new Date().toISOString(),
      },
    },
    overdue: false,
    daysOverdue: null,
    ...overrides,
  };
}

function renderReturnPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ReturnPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  useSessionStore.setState({ email: 'reader@example.com' });
  vi.clearAllMocks();
});

describe('ReturnPage', () => {
  it('shows empty state when user has no active checkouts', async () => {
    vi.mocked(useUserCheckouts).mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useUserCheckouts>);

    vi.mocked(useReturn).mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useReturn>);

    renderReturnPage();

    await waitFor(() => {
      expect(screen.getByText('Your reading list is clear')).toBeDefined();
    });
  });

  it('lists active checkouts with title and author', async () => {
    const item = makeCheckoutItem();
    vi.mocked(useUserCheckouts).mockReturnValue({
      data: [item],
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useUserCheckouts>);

    vi.mocked(useReturn).mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useReturn>);

    renderReturnPage();

    await waitFor(() => {
      expect(screen.getByText('Clean Code')).toBeDefined();
      expect(screen.getByText('Robert C. Martin')).toBeDefined();
    });
  });

  it('shows overdue badge for past-due items', async () => {
    const overdueItem = makeCheckoutItem({ overdue: true, daysOverdue: 3 });
    vi.mocked(useUserCheckouts).mockReturnValue({
      data: [overdueItem],
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useUserCheckouts>);

    vi.mocked(useReturn).mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useReturn>);

    renderReturnPage();

    await waitFor(() => {
      expect(screen.getByText('3d overdue')).toBeDefined();
    });
  });

  it('submit button is disabled without a selection', async () => {
    const item = makeCheckoutItem();
    vi.mocked(useUserCheckouts).mockReturnValue({
      data: [item],
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useUserCheckouts>);

    vi.mocked(useReturn).mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useReturn>);

    renderReturnPage();

    await waitFor(() => {
      const button = screen.getByRole('button', { name: 'Select a book to return' });
      expect(button).toBeDefined();
      expect(button).toHaveAttribute('disabled');
    });
  });

  it('shows condition notes textarea after selecting a checkout', async () => {
    const item = makeCheckoutItem();
    vi.mocked(useUserCheckouts).mockReturnValue({
      data: [item],
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useUserCheckouts>);

    vi.mocked(useReturn).mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useReturn>);

    renderReturnPage();

    await waitFor(() => {
      expect(screen.getByText('Clean Code')).toBeDefined();
    });

    // Click the checkout card to select it
    fireEvent.click(screen.getByText('Clean Code'));

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/condition/i)).toBeDefined();
    });
  });
});
