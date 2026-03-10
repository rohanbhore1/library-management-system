import type { Genre } from '../types';

// ─── Pagination ────────────────────────────────────────────────────────────

export const PAGE_SIZE = 20;

// ─── Genre display metadata ────────────────────────────────────────────────

export interface GenreMeta {
  label: string;
  // Tailwind class for the left border — used by BookCard
  borderClass: string;
  // Hex color for the genre badge pill background
  badgeColor: string;
  // Text color inside the badge
  badgeTextColor: string;
}

// Maps genre enum values to visual design properties.
// These colors match the design tokens in index.css and tailwind.config.ts.
export const GENRE_META: Record<Genre, GenreMeta> = {
  FICTION: {
    label: 'Fiction',
    borderClass: 'genre-border-FICTION',
    badgeColor: 'bg-indigo-500/15',
    badgeTextColor: 'text-indigo-400',
  },
  TECHNOLOGY: {
    label: 'Technology',
    borderClass: 'genre-border-TECHNOLOGY',
    badgeColor: 'bg-cyan-500/15',
    badgeTextColor: 'text-cyan-400',
  },
  SCIENCE: {
    label: 'Science',
    borderClass: 'genre-border-SCIENCE',
    badgeColor: 'bg-emerald-500/15',
    badgeTextColor: 'text-emerald-400',
  },
  HISTORY: {
    label: 'History',
    borderClass: 'genre-border-HISTORY',
    badgeColor: 'bg-amber-500/15',
    badgeTextColor: 'text-amber-400',
  },
  BIOGRAPHY: {
    label: 'Biography',
    borderClass: 'genre-border-BIOGRAPHY',
    badgeColor: 'bg-orange-500/15',
    badgeTextColor: 'text-orange-400',
  },
  MYSTERY: {
    label: 'Mystery',
    borderClass: 'genre-border-MYSTERY',
    badgeColor: 'bg-purple-500/15',
    badgeTextColor: 'text-purple-400',
  },
  FANTASY: {
    label: 'Fantasy',
    borderClass: 'genre-border-FANTASY',
    badgeColor: 'bg-pink-500/15',
    badgeTextColor: 'text-pink-400',
  },
  NON_FICTION: {
    label: 'Non-Fiction',
    borderClass: 'genre-border-NON_FICTION',
    badgeColor: 'bg-slate-500/15',
    badgeTextColor: 'text-slate-400',
  },
};

export const ALL_GENRES: Genre[] = [
  'FICTION',
  'NON_FICTION',
  'SCIENCE',
  'TECHNOLOGY',
  'HISTORY',
  'BIOGRAPHY',
  'MYSTERY',
  'FANTASY',
];

// ─── Checkout rules — must match backend CHECKOUT_RULES ───────────────────

export const MAX_ACTIVE_CHECKOUTS = 3;
export const DEFAULT_DUE_DATE_DAYS = 14;
export const MAX_DUE_DATE_DAYS = 30;

// ─── Debounce ─────────────────────────────────────────────────────────────

export const SEARCH_DEBOUNCE_MS = 300;
