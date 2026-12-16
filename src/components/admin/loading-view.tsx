/** Skeleton shown while a dashboard page loads. */
export default function LoadingView() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="h-9 w-72 animate-pulse bg-fibre-200" />
      <div className="mt-3 h-4 w-96 max-w-full animate-pulse bg-fibre-200" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse bg-fibre-200" />
        ))}
      </div>
      <div className="mt-6 h-72 animate-pulse bg-fibre-200" />
    </div>
  );
}
