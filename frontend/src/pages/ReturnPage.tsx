import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useSessionStore } from '../store/sessionStore';
import { useUserCheckouts } from '../hooks/useUserCheckouts';
import { useReturn } from '../hooks/useReturn';
import EmailCaptureModal from '../components/EmailCaptureModal';
import type { ActiveCheckoutItem, Genre } from '../types';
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

export default function ReturnPage() {
  const email = useSessionStore((s) => s.email);
  const clearEmail = useSessionStore((s) => s.clearEmail);
  const [showEmailCapture, setShowEmailCapture] = useState(!email);
  const [selectedCheckoutId, setSelectedCheckoutId] = useState<string | null>(null);
  const [conditionNotes, setConditionNotes] = useState('');
  const [returningIds, setReturningIds] = useState<Set<string>>(new Set());

  const { data: checkouts = [], isLoading, isError } = useUserCheckouts(email);
  const returnMutation = useReturn();

  const handleReturn = async () => {
    if (!selectedCheckoutId) return;

    setReturningIds((ids) => new Set([...ids, selectedCheckoutId]));

    try {
      const result = await returnMutation.mutateAsync({
        checkoutId: selectedCheckoutId,
        conditionNotes: conditionNotes.trim() || undefined,
      });

      toast.success(`Returned "${result.book.title}". Thanks!`);
      setSelectedCheckoutId(null);
      setConditionNotes('');
    } catch (err) {
      if (err instanceof AxiosError && err.response?.data) {
        const errorData = err.response.data as { error: { message: string } };
        toast.error(errorData.error.message);
      } else {
        toast.error('Return failed. Please try again.');
      }
    } finally {
      setReturningIds((ids) => {
        const next = new Set(ids);
        next.delete(selectedCheckoutId);
        return next;
      });
    }
  };

  const selectedItem = checkouts.find((c) => c.checkout.id === selectedCheckoutId);

  if (!email || showEmailCapture) {
    return (
      <EmailCaptureModal
        onComplete={() => setShowEmailCapture(false)}
        onDismiss={() => setShowEmailCapture(false)}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Page header with email chip */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-3" style={{ color: 'var(--text)' }}>
          Return a Book
        </h1>
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          <span>Returning as <strong style={{ color: 'var(--text)' }}>{email}</strong></span>
          <span>·</span>
          <button
            onClick={() => { clearEmail(); setShowEmailCapture(true); }}
            className="underline transition-opacity hover:opacity-70"
            style={{ color: '#6366f1' }}
          >
            Not you?
          </button>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-card" />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
          <p className="text-sm">Couldn't load your checkouts. Please try refreshing.</p>
        </div>
      )}

      {/* Empty state — clear and helpful */}
      {!isLoading && !isError && checkouts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-4xl mb-4">✨</div>
          <h2 className="text-base font-semibold mb-2" style={{ color: 'var(--text)' }}>
            Your reading list is clear
          </h2>
          <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
            You don't have any active checkouts. Ready to find something new?
          </p>
          <Link
            to="/"
            className="px-4 py-2 rounded-input text-sm font-medium text-white transition-all duration-150"
            style={{ backgroundColor: '#6366f1' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = '#4f46e5'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = '#6366f1'; }}
          >
            Browse books
          </Link>
        </div>
      )}

      {/* Checkout list */}
      {!isLoading && !isError && checkouts.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
            Select a book to return
          </p>

          {checkouts.map((item: ActiveCheckoutItem) => {
            const { checkout, overdue, daysOverdue } = item;
            const book = checkout.book;
            const isSelected = selectedCheckoutId === checkout.id;
            const isBeingReturned = returningIds.has(checkout.id);
            const borderColor = GENRE_BORDER_COLORS[book.genre];

            const dueDate = new Date(checkout.dueDate);
            const checkedOutDate = new Date(checkout.checkedOutAt);
            const daysLeft = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

            return (
              <div key={checkout.id} className="animate-fadeIn">
                <button
                  onClick={() => setSelectedCheckoutId(isSelected ? null : checkout.id)}
                  disabled={isBeingReturned}
                  className="w-full text-left rounded-card p-4 transition-all duration-150 border-l-[3px]"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: `1px solid ${isSelected ? '#6366f1' : 'var(--border)'}`,
                    borderLeftWidth: '3px',
                    borderLeftColor: borderColor,
                    boxShadow: isSelected ? '0 0 0 2px rgba(99, 102, 241, 0.2)' : 'none',
                    cursor: isBeingReturned ? 'not-allowed' : 'pointer',
                    opacity: isBeingReturned ? 0.6 : 1,
                  }}
                >
                  <div className="flex gap-3">
                    {/* Cover thumbnail */}
                    <img
                      src={book.coverImageUrl}
                      alt={book.title}
                      className="w-10 h-14 object-cover rounded-sm flex-shrink-0"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium leading-snug" style={{ color: 'var(--text)' }}>
                          {book.title}
                        </h3>

                        {/* Overdue / days left badge */}
                        <span
                          className="flex-shrink-0 px-2 py-0.5 rounded-badge text-xs font-medium"
                          style={{
                            backgroundColor: overdue ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                            color: overdue ? 'var(--error)' : 'var(--success)',
                          }}
                        >
                          {overdue ? `${daysOverdue}d overdue` : `${daysLeft}d left`}
                        </span>
                      </div>

                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {book.author}
                      </p>

                      <div className="flex items-center gap-3 mt-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span>Out: {checkedOutDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        <span>·</span>
                        <span>Due: {dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>

                  {/* Selection indicator */}
                  {isSelected && (
                    <div className="mt-3 flex items-center gap-1.5 text-xs" style={{ color: '#6366f1' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                      Selected
                    </div>
                  )}
                </button>
              </div>
            );
          })}

          {/* Condition notes — fades in after selection */}
          {selectedCheckoutId && (
            <div className="mt-4 animate-fadeIn">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Condition notes <span className="font-normal">(optional)</span>
              </label>
              <textarea
                value={conditionNotes}
                onChange={(e) => setConditionNotes(e.target.value)}
                placeholder="e.g. Minor dog-ear on page 12, otherwise great condition"
                rows={3}
                className="w-full px-3 py-2.5 text-sm rounded-input resize-none transition-all duration-150"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                  outline: 'none',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#6366f1';
                  e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--border)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          )}

          {/* Submit button */}
          <button
            onClick={() => void handleReturn()}
            disabled={!selectedCheckoutId || returnMutation.isPending}
            className="w-full mt-4 py-2.5 rounded-input text-sm font-medium transition-all duration-150"
            style={{
              backgroundColor: selectedCheckoutId && !returnMutation.isPending ? '#6366f1' : 'var(--bg-elevated)',
              color: selectedCheckoutId && !returnMutation.isPending ? '#ffffff' : 'var(--text-muted)',
              cursor: selectedCheckoutId && !returnMutation.isPending ? 'pointer' : 'not-allowed',
            }}
            onMouseEnter={(e) => {
              if (selectedCheckoutId && !returnMutation.isPending) {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4f46e5';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedCheckoutId && !returnMutation.isPending) {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#6366f1';
              }
            }}
          >
            {returnMutation.isPending
              ? 'Returning...'
              : selectedItem
                ? `Return "${selectedItem.checkout.book.title}"`
                : 'Select a book to return'}
          </button>
        </div>
      )}
    </div>
  );
}
