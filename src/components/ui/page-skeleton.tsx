/** Skeletons shaped like real content while child component is in suspense  */
export default function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-5">
      <div className="h-9 w-48 animate-skeleton rounded-badge bg-raised" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="card h-21 animate-skeleton" />
        ))}
      </div>
      <div className="card flex flex-col">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex h-15.5 items-center gap-3 border-b border-line px-4 last:border-0">
            <span className="size-8.5 animate-skeleton rounded-full bg-raised" />
            <span className="h-3 w-32 animate-skeleton rounded-badge bg-raised" />
            <span className="ml-auto h-3 w-20 animate-skeleton rounded-badge bg-raised" />
          </div>
        ))}
      </div>
    </div>
  );
}
