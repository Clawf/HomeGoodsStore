/** Shimmer placeholders shown while the catalog loads, matching the card grid. */
export function GridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div
      className="grid gap-[26px] [grid-template-columns:repeat(auto-fill,minmax(236px,1fr))]"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-card border border-line bg-surface">
          <div className="skeleton-shim aspect-[4/5] w-full" />
          <div className="px-4 pb-[18px] pt-[15px]">
            <div className="mb-[11px] h-[9px] w-2/5 rounded bg-[#ebe6dc]" />
            <div className="mb-[15px] h-3 w-4/5 rounded bg-[#ebe6dc]" />
            <div className="h-[13px] w-1/3 rounded bg-[#ebe6dc]" />
          </div>
        </div>
      ))}
    </div>
  );
}
