'use client';

import { useEffect, useRef } from 'react';
import { formatCount } from '@/lib/format';
import type { Product } from '@/types/product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  items: Product[];
  tokens: string[];
  wishlist: Set<number>;
  onToggleWish: (id: number) => void;
  hasMore: boolean;
  shownCount: number;
  totalCount: number;
  onLoadMore: () => void;
}

/**
 * Renders the visible slice of results and grows it on demand. Only ~48 cards
 * are in the DOM at a time; scrolling near the bottom loads the next batch via
 * an IntersectionObserver, with an explicit button as a no-JS/observer fallback.
 * Capping the DOM keeps the page buttery even though 4,000 items live in memory.
 */
export function ProductGrid({
  items,
  tokens,
  wishlist,
  onToggleWish,
  hasMore,
  shownCount,
  totalCount,
  onLoadMore,
}: ProductGridProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) onLoadMore();
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, onLoadMore]);

  return (
    <div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {items.map((product) => (
          <li key={product.id}>
            <ProductCard
              product={product}
              tokens={tokens}
              wished={wishlist.has(product.id)}
              onToggleWish={onToggleWish}
            />
          </li>
        ))}
      </ul>

      <div ref={sentinelRef} className="mt-10 flex flex-col items-center gap-3 pb-4">
        {hasMore ? (
          <>
            <p className="text-[13.5px] text-faint">
              Showing {formatCount(shownCount)} of {formatCount(totalCount)}
            </p>
            <button
              type="button"
              onClick={onLoadMore}
              className="focus-ring rounded-full border border-line-strong bg-bg px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent-ink"
            >
              Load more
            </button>
          </>
        ) : (
          totalCount > 0 && (
            <p className="text-[13.5px] text-faint">
              {totalCount > shownCount ? '' : `You've reached the end — all ${formatCount(totalCount)} shown`}
            </p>
          )
        )}
      </div>
    </div>
  );
}
