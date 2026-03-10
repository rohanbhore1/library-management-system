import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { useSessionStore } from '../store/sessionStore';
import { useCheckout } from '../hooks/useCheckout';
import { useUserCheckouts } from '../hooks/useUserCheckouts';
import type { Book, Genre } from '../types';
import { MAX_ACTIVE_CHECKOUTS, DEFAULT_DUE_DATE_DAYS, MAX_DUE_DATE_DAYS, GENRE_META } from '../constants';
import { AxiosError } from 'axios';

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

function addDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function toDateInputValue(date: Date): string {
  return date.toISOString().split('T')[0]!;
}

const checkoutSchema = z.object({
  dueDate: z
    .string()
    .min(1, 'Please select a due date')
    .refine((val) => new Date(val) > new Date(), 'Due date must be in the future')
    .refine(
      (val) => {
        const days = (new Date(val).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        return days <= MAX_DUE_DATE_DAYS;
      },
      `Due date cannot be more than ${MAX_DUE_DATE_DAYS} days from today`,
    ),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface CheckoutModalProps {
  book: Book;
  onClose: () => void;
}

export default function CheckoutModal({ book, onClose }: CheckoutModalProps) {
  const email = useSessionStore((s) => s.email);
  const clearEmail = useSessionStore((s) => s.clearEmail);
  const { data: userCheckouts = [] } = useUserCheckouts(email);
  const checkout = useCheckout();

  const activeCount = userCheckouts.length;
  const atLimit = activeCount >= MAX_ACTIVE_CHECKOUTS;

  // Progress bar colour shifts to warn as the user approaches their limit
  const progressPercent = Math.min((activeCount / MAX_ACTIVE_CHECKOUTS) * 100, 100);
  const progressColor =
    activeCount >= MAX_ACTIVE_CHECKOUTS ? 'var(--error)' :
    activeCount >= 2 ? 'var(--warning)' :
    'var(--success)';

  const genre = GENRE_META[book.genre];
  const borderColor = GENRE_BORDER_COLORS[book.genre];

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      dueDate: toDateInputValue(addDays(DEFAULT_DUE_DATE_DAYS)),
    },
  });

  const onSubmit = async ({ dueDate }: CheckoutFormValues) => {
    if (!email) return;

    try {
      const result = await checkout.mutateAsync({
        bookId: book.id,
        userEmail: email,
        dueDate: new Date(dueDate).toISOString(),
      });

      const formattedDate = new Date(result.dueDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      toast.success(`Checked out! Return by ${formattedDate}`);
      onClose();
    } catch (err) {
      if (err instanceof AxiosError && err.response?.data) {
        const errorData = err.response.data as { error: { code: string; message: string } };
        toast.error(errorData.error.message);
      } else {
        toast.error('Something went wrong. Please try again.');
      }
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full sm:max-w-lg rounded-card p-6 animate-slideUp"
        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
            Check Out Book
          </h2>
          <button
            onClick={onClose}
            className="transition-opacity duration-150 hover:opacity-60 p-1"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Book preview */}
        <div
          className="flex gap-3 p-3 rounded-input mb-5"
          style={{
            backgroundColor: 'var(--bg)',
            border: '1px solid var(--border)',
            borderLeftWidth: '3px',
            borderLeftColor: borderColor,
          }}
        >
          <img
            src={book.coverImageUrl}
            alt={book.title}
            className="w-12 h-16 object-cover rounded-sm flex-shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <div className="min-w-0">
            <h3 className="text-sm font-medium leading-snug truncate" style={{ color: 'var(--text)' }}>
              {book.title}
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {book.author}
            </p>
            <span className={`inline-flex items-center mt-1 px-1.5 py-0.5 rounded-badge text-xs ${genre.badgeColor} ${genre.badgeTextColor}`}>
              {genre.label}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email display — read-only with change link */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Email
            </label>
            <div
              className="flex items-center gap-2 px-3 py-2.5 rounded-input"
              style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span className="text-sm flex-1 truncate" style={{ color: 'var(--text)' }}>{email}</span>
              <button
                type="button"
                onClick={clearEmail}
                className="text-xs underline transition-opacity hover:opacity-70"
                style={{ color: 'var(--text-muted)' }}
              >
                Change
              </button>
            </div>
          </div>

          {/* Due date picker */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Return by
            </label>
            <input
              type="date"
              min={toDateInputValue(addDays(1))}
              max={toDateInputValue(addDays(MAX_DUE_DATE_DAYS))}
              {...register('dueDate')}
              className="w-full px-3 py-2.5 text-sm rounded-input transition-all duration-150"
              style={{
                backgroundColor: 'var(--bg)',
                border: `1px solid ${errors.dueDate ? 'var(--error)' : 'var(--border)'}`,
                color: 'var(--text)',
                outline: 'none',
              }}
              onFocus={(e) => {
                if (!errors.dueDate) {
                  e.target.style.borderColor = '#6366f1';
                  e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
                }
              }}
              onBlur={(e) => {
                if (!errors.dueDate) {
                  e.target.style.borderColor = 'var(--border)';
                  e.target.style.boxShadow = 'none';
                }
              }}
            />
            {errors.dueDate && (
              <p className="text-xs mt-1" style={{ color: 'var(--error)' }}>
                {errors.dueDate.message}
              </p>
            )}
          </div>

          {/* Active checkout counter as progress bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Active checkouts
              </span>
              <span className="text-xs font-medium" style={{ color: progressColor }}>
                {activeCount} / {MAX_ACTIVE_CHECKOUTS}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%`, backgroundColor: progressColor }}
              />
            </div>
            {atLimit && (
              <p className="text-xs mt-1.5" style={{ color: 'var(--error)' }}>
                You've reached the maximum of {MAX_ACTIVE_CHECKOUTS} checked-out books. Return one to borrow another.
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting || atLimit}
            className="w-full py-2.5 rounded-input text-sm font-medium transition-all duration-150 mt-2"
            style={{
              backgroundColor: isSubmitting || atLimit ? 'var(--bg-elevated)' : '#6366f1',
              color: isSubmitting || atLimit ? 'var(--text-muted)' : '#ffffff',
              cursor: isSubmitting || atLimit ? 'not-allowed' : 'pointer',
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting && !atLimit) {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4f46e5';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSubmitting && !atLimit) {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#6366f1';
              }
            }}
          >
            {isSubmitting ? 'Checking out...' : 'Check Out Book'}
          </button>
        </form>
      </div>
    </div>
  );
}
