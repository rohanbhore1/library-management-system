// Skeleton card — matches the exact shape of BookCard so the loading state
// doesn't cause layout shift when real content arrives.

export default function SkeletonCard() {
  return (
    <div
      className="rounded-card p-4 border-l-[3px] flex flex-col gap-3"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderLeftColor: 'var(--border)',
        borderLeftWidth: '3px',
      }}
    >
      {/* Cover image placeholder */}
      <div className="skeleton w-full h-40 rounded-md" />

      {/* Genre badge placeholder */}
      <div className="skeleton h-5 w-20 rounded-badge" />

      {/* Title — two lines */}
      <div className="space-y-1.5">
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
      </div>

      {/* Author */}
      <div className="skeleton h-3.5 w-1/2 rounded" />

      {/* Availability */}
      <div className="skeleton h-3.5 w-2/3 rounded" />

      {/* Button */}
      <div className="skeleton h-9 w-full rounded-input mt-auto" />
    </div>
  );
}
