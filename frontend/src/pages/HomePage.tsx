import { useState, useRef, useCallback, useEffect, useLayoutEffect } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { useBooks } from '../hooks/useBooks';
import { useSessionStore } from '../store/sessionStore';
import BookCard from '../components/BookCard';
import SkeletonCard from '../components/SkeletonCard';
import SearchInput from '../components/SearchInput';
import GenreFilterTabs from '../components/GenreFilterTabs';
import CheckoutModal from '../components/CheckoutModal';
import EmailCaptureModal from '../components/EmailCaptureModal';
import type { Book, Genre } from '../types';

export default function HomePage() {
  const email = useSessionStore((s) => s.email);
  const [selectedGenre, setSelectedGenre] = useState<Genre | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [checkoutBook, setCheckoutBook] = useState<Book | null>(null);
  const [showEmailCapture, setShowEmailCapture] = useState(false);
  const [pendingCheckoutBook, setPendingCheckoutBook] = useState<Book | null>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, refetch } = useBooks({
    genre: selectedGenre,
    search: searchQuery,
  });

  const allBooks = data?.pages.flatMap((page) => page.books) ?? [];

  // Responsive column count — drives both virtualizer row grouping and grid layout
  const [colCount, setColCount] = useState(() => {
    if (typeof window === 'undefined') return 2;
    if (window.innerWidth >= 1280) return 4;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  });

  useEffect(() => {
    const onResize = () => {
      setColCount(
        window.innerWidth >= 1280 ? 4
          : window.innerWidth >= 1024 ? 3
          : window.innerWidth >= 640 ? 2
          : 1,
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Group flat book list into rows — each row has colCount books
  const rowCount = Math.ceil(allBooks.length / colCount);

  // Container ref — tells the virtualizer how far down the page the grid starts
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);

  // Measure the container's offset from the top of the document after mount/resize.
  // useWindowVirtualizer needs this to know which rows are currently in the viewport.
  useLayoutEffect(() => {
    if (containerRef.current) {
      setScrollMargin(containerRef.current.offsetTop);
    }
  });

  // useWindowVirtualizer virtualizes based on the natural window scroll —
  // no fixed-height container, no guessing the available space.
  const rowVirtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => 340,
    overscan: 3,
    scrollMargin,
  });

  // Sentinel for infinite scroll — a tiny div placed below the grid.
  // IntersectionObserver fires (relative to viewport) when the user scrolls near the end.
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const setSentinelRef = useCallback((node: HTMLDivElement | null) => {
    sentinelRef.current = node;
  }, []);

  // Attach / detach observer whenever fetch state changes.
  // NOT including allBooks.length — that would cause a re-attach immediately after
  // each page loads, which fires the observer again and cascades through all pages.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleCheckoutClick = (book: Book) => {
    if (!email) {
      setPendingCheckoutBook(book);
      setShowEmailCapture(true);
    } else {
      setCheckoutBook(book);
    }
  };

  const handleEmailCaptured = () => {
    setShowEmailCapture(false);
    if (pendingCheckoutBook) {
      setCheckoutBook(pendingCheckoutBook);
      setPendingCheckoutBook(null);
    }
  };

  const gridCols =
    colCount === 4 ? 'grid-cols-4' :
    colCount === 3 ? 'grid-cols-3' :
    colCount === 2 ? 'grid-cols-2' :
    'grid-cols-1';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>
          Browse Books
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {data?.pages[0]?.pagination.total
            ? `${data.pages[0].pagination.total} books in the collection`
            : 'Explore the collection'}
        </p>
      </div>

      {/* Search + filters */}
      <div className="space-y-3 mb-6">
        <SearchInput
          value={searchQuery}
          onChange={(q) => { setSearchQuery(q); }}
        />
        <GenreFilterTabs
          selected={selectedGenre}
          onSelect={setSelectedGenre}
        />
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-4xl mb-4">📡</div>
          <h2 className="text-base font-semibold mb-2" style={{ color: 'var(--text)' }}>
            Couldn't load books
          </h2>
          <p className="text-sm mb-5 max-w-sm" style={{ color: 'var(--text-muted)' }}>
            The library server isn't responding right now. Make sure the backend is running
            with <code className="font-mono text-xs px-1 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-elevated)' }}>npm start</code>.
          </p>
          <button
            onClick={() => void refetch()}
            className="px-4 py-2 rounded-input text-sm font-medium text-white transition-all duration-150"
            style={{ backgroundColor: '#6366f1' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4f46e5'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#6366f1'; }}
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && allBooks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h2 className="text-base font-semibold mb-2" style={{ color: 'var(--text)' }}>
            No books found
          </h2>
          <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
            {searchQuery
              ? `No results for "${searchQuery}"${selectedGenre ? ` in ${selectedGenre}` : ''}.`
              : 'No books in this genre yet.'}
          </p>
          {(searchQuery || selectedGenre) && (
            <button
              onClick={() => { setSearchQuery(''); setSelectedGenre(undefined); }}
              className="text-sm underline transition-opacity hover:opacity-70"
              style={{ color: '#6366f1' }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Windowed book grid — page scrolls naturally; only visible rows are in the DOM */}
      {!isLoading && !isError && allBooks.length > 0 && (
        <div ref={containerRef}>
          {/* Virtual canvas — height matches total estimated content so scrollbar is correct */}
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const startIdx = virtualRow.index * colCount;
              const rowBooks = allBooks.slice(startIdx, startIdx + colCount);

              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    // Subtract scrollMargin so items are positioned relative to the container,
                    // not relative to the top of the document.
                    transform: `translateY(${virtualRow.start - scrollMargin}px)`,
                  }}
                >
                  <div className={`grid ${gridCols} gap-4 pb-4`}>
                    {rowBooks.map((book) => (
                      <div key={book.id} className="animate-fadeIn">
                        <BookCard book={book} onCheckout={handleCheckoutClick} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sentinel — triggers fetch when user scrolls near the bottom */}
          {hasNextPage && <div ref={setSentinelRef} style={{ height: 1 }} />}

          {/* Skeleton row while next page loads */}
          {isFetchingNextPage && (
            <div className={`grid ${gridCols} gap-4 pb-4`}>
              {Array.from({ length: colCount }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          )}

          {!hasNextPage && allBooks.length > 0 && (
            <p className="text-center text-sm mt-8 pb-4" style={{ color: 'var(--text-muted)' }}>
              You've seen all {allBooks.length} books
            </p>
          )}
        </div>
      )}

      {/* Email capture — shown before first checkout */}
      {showEmailCapture && (
        <EmailCaptureModal
          onComplete={handleEmailCaptured}
          onDismiss={() => {
            setShowEmailCapture(false);
            setPendingCheckoutBook(null);
          }}
        />
      )}

      {/* Checkout modal */}
      {checkoutBook && (
        <CheckoutModal
          book={checkoutBook}
          onClose={() => setCheckoutBook(null)}
        />
      )}
    </div>
  );
}
