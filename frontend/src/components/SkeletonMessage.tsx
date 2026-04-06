export function SkeletonMessage() {
  return (
    <div className="rounded-2xl border border-border bg-panel p-4">
      <div className="skeleton h-4 w-3/4 rounded-md" />
      <div className="skeleton mt-2 h-4 w-5/6 rounded-md" />
      <div className="skeleton mt-2 h-4 w-1/2 rounded-md" />
    </div>
  );
}
