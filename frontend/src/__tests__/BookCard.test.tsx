import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BookCard from '../components/BookCard';
import type { Book } from '../types';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 'cltest000001',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    genre: 'TECHNOLOGY',
    description: 'A book about clean code',
    coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
    totalCopies: 3,
    availableCopies: 2,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('BookCard', () => {
  it('renders title, author, and genre correctly', () => {
    const book = makeBook();
    render(<BookCard book={book} onCheckout={vi.fn()} />);

    expect(screen.getByText('Clean Code')).toBeDefined();
    expect(screen.getByText('Robert C. Martin')).toBeDefined();
    expect(screen.getByText('Technology')).toBeDefined();
  });

  it('shows correct availability copy when copies are available', () => {
    const book = makeBook({ availableCopies: 2, totalCopies: 3 });
    render(<BookCard book={book} onCheckout={vi.fn()} />);

    expect(screen.getByText('2 of 3 copies available')).toBeDefined();
  });

  it('shows "All copies checked out" when availableCopies is 0', () => {
    const book = makeBook({ availableCopies: 0 });
    render(<BookCard book={book} onCheckout={vi.fn()} />);

    expect(screen.getByText('All copies checked out')).toBeDefined();
  });

  it('checkout button is disabled when availableCopies is 0', () => {
    const onCheckout = vi.fn();
    const book = makeBook({ availableCopies: 0 });
    render(<BookCard book={book} onCheckout={onCheckout} />);

    const button = screen.getByRole('button', { name: /check out/i });
    expect(button).toHaveAttribute('disabled');

    fireEvent.click(button);
    expect(onCheckout).not.toHaveBeenCalled();
  });

  it('calls onCheckout with the book when button is clicked and available', () => {
    const onCheckout = vi.fn();
    const book = makeBook({ availableCopies: 2 });
    render(<BookCard book={book} onCheckout={onCheckout} />);

    fireEvent.click(screen.getByRole('button', { name: /check out/i }));
    expect(onCheckout).toHaveBeenCalledWith(book);
  });

  it('renders fallback initial when image errors', () => {
    const book = makeBook({ title: 'Quantum Physics' });
    render(<BookCard book={book} onCheckout={vi.fn()} />);

    const img = screen.getByRole('img');
    fireEvent.error(img);

    // After error, the fallback initial 'Q' should appear
    expect(screen.getByText('Q')).toBeDefined();
  });
});
