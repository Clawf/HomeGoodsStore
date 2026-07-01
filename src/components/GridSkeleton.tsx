/** Shimmer placeholders shown while the catalog loads, matching the card grid. */
export function GridSkeleton({ count = 15 }: { count?: number }) {
  return (
    <ul
      className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <li key={index} className="overflow-hidden rounded-card border border-line bg-bg">
          <div className="skeleton aspect-[4/5] w-full" />
          <div className="flex flex-col gap-2 p-4">
            <div className="skeleton h-3.5 w-4/5 rounded" />
            <div className="skeleton h-3 w-2/5 rounded" />
            <div className="mt-2 flex items-center justify-between">
              <div className="skeleton h-4 w-14 rounded" />
              <div className="skeleton h-3 w-10 rounded" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
