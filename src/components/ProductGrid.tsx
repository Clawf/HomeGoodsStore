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
      <ul className="grid gap-[26px] [grid-template-columns:repeat(auto-fill,minmax(236px,1fr))]">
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

      <div ref={sentinelRef} className="mt-11 flex flex-col items-center gap-3 pb-2">
        {hasMore ? (
          <>
            <p className="font-mono text-[11px] uppercase tracking-[0.13em] text-muted-2">
              Showing {formatCount(shownCount)} of {formatCount(totalCount)}
            </p>
            <button
              type="button"
              onClick={onLoadMore}
              className="focus-ring rounded-full border border-line-2 bg-surface px-6 py-2.5 text-[13.5px] font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
            >
              Load more
            </button>
          </>
        ) : (
          totalCount > 0 && (
            <p className="font-mono text-[11px] uppercase tracking-[0.13em] text-muted-2">
              You&rsquo;ve reached the end — {formatCount(totalCount)} shown
            </p>
          )
        )}
      </div>
    </div>
  );
}
