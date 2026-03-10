import { useState } from 'react';
import type { Book, Genre } from '../types';
import { GENRE_META } from '../constants';

interface BookCardProps {
  book: Book;
  onCheckout: (book: Book) => void;
}

// Derive a background tint from the book title string — used as a fallback
// when the cover image fails to load or the ISBN has no Open Library cover.
function getTitleColor(title: string): string {
  const colors = [
    '#6366f1',
    '#06b6d4',
    '#10b981',
    '#f59e0b',
    '#f97316',
    '#a855f7',
    '#ec4899',
    '#64748b',
  ];
  const hash = title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length] ?? '#6366f1';
}

// Maps genre to the hex color for the left border — defined here so it's
// colocated with the component that uses it, not scattered across files.
const GENRE_BORDER_COLORS: Record<Genre, string> = {
  FICTION: '#6366f1',
  TECHNOLOGY: '#06b6d4',
  SCIENCE: '#10b981',
  HISTORY: '#f59e0b',
  BIOGRAPHY: '#f97316',
  MYSTERY: '#a855f7',
  FANTASY: '#ec4899',
  NON_FICTION: '#64748b',
};

export default function BookCard({ book, onCheckout }: BookCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const genre = GENRE_META[book.genre];
  const isAvailable = book.availableCopies > 0;
  const titleColor = getTitleColor(book.title);
  const borderColor = GENRE_BORDER_COLORS[book.genre];

  return (
    <div
      className="rounded-card flex flex-col gap-3 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderLeftWidth: '3px',
        borderLeftColor: borderColor,
      }}
    >
      {/* Cover image — falls back to a colored div with the book's first letter */}
      <div
        className="relative w-full h-40 rounded-md overflow-hidden flex items-center justify-center"
        style={{ backgroundColor: `${titleColor}15` }}
      >
        {!imageError ? (
          <>
            {!imageLoaded && <div className="absolute inset-0 skeleton" />}
            <img
              src={book.coverImageUrl}
              alt={`Cover of ${book.title}`}
              className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          </>
        ) : (
          // Fallback: large initial letter on a tinted background
          <span
            className="text-5xl font-bold select-none"
            style={{ color: titleColor, opacity: 0.8 }}
            aria-hidden="true"
          >
            {book.title.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      {/* Genre badge */}
      <span
        className={`inline-flex items-center self-start px-2 py-0.5 rounded-badge text-xs font-medium ${genre.badgeColor} ${genre.badgeTextColor}`}
      >
        {genre.label}
      </span>

      {/* Title — clamped to 2 lines */}
      <h3
        className="text-sm font-semibold line-clamp-2 leading-snug"
        style={{ color: 'var(--text)' }}
      >
        {book.title}
      </h3>

      {/* Author */}
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        {book.author}
      </p>

      {/* Availability */}
      <p
        className="text-xs font-medium"
        style={{ color: isAvailable ? 'var(--success)' : 'var(--error)' }}
      >
        {isAvailable
          ? `${book.availableCopies} of ${book.totalCopies} ${book.totalCopies === 1 ? 'copy' : 'copies'} available`
          : 'All copies checked out'}
      </p>

      {/* Checkout button — disabled with tooltip when no copies */}
      <button
        onClick={() => isAvailable && onCheckout(book)}
        disabled={!isAvailable}
        title={!isAvailable ? 'All copies are currently checked out' : undefined}
        className="mt-auto w-full py-2 px-4 rounded-input text-sm font-medium transition-all duration-150"
        style={
          isAvailable
            ? { backgroundColor: '#6366f1', color: '#ffffff', cursor: 'pointer' }
            : {
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-muted)',
                cursor: 'not-allowed',
              }
        }
        onMouseEnter={(e) => {
          if (isAvailable) {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4f46e5';
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              '0 4px 12px rgba(99, 102, 241, 0.3)';
          }
        }}
        onMouseLeave={(e) => {
          if (isAvailable) {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#6366f1';
            (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
          }
        }}
      >
        Check Out
      </button>
    </div>
  );
}
