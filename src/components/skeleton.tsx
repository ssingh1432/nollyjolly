/** Placeholder blocks while a page loads; the header stays usable. */
export function Skeleton() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-3">
      <div className="h-8 w-1/2 rounded-lg bg-lavender" />
      <div className="h-24 rounded-xl bg-lavender" />
      <div className="h-24 rounded-xl bg-lavender" />
    </div>
  );
}
