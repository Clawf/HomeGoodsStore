'use client';

import { useCallback, useMemo, useState } from 'react';
import { useCatalog } from '@/hooks/useCatalog';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { createSearchEngine, type Filters, type SortMode } from '@/lib/search';
import { parsePriceIntent } from '@/lib/search/priceIntent';
import { ActiveFilters } from './ActiveFilters';
import { EmptyState } from './EmptyState';
import { FilterToolbar } from './FilterToolbar';
import { GridSkeleton } from './GridSkeleton';
import { Header } from './Header';
import { MaterialRail } from './MaterialRail';
import { ProductGrid } from './ProductGrid';
import { ResultCount } from './ResultCount';

const PAGE_SIZE = 48;
const SUGGESTIONS = ['rattan', 'oak', 'brass lamp', 'marble tray', 'linen', 'velvet chair', 'under $100'];

function scrollToTop() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/**
 * The one client boundary for the whole experience. It owns all interaction
 * state, runs the (swappable) search engine over the in-memory catalog via a
 * memo, and composes the header, filters, and results grid.
 */
export function DiscoveryApp() {
  const { status, products, facets, error } = useCatalog();

  const [rawQuery, setRawQuery] = useState('');
  const query = useDebouncedValue(rawQuery, 150);

  const [category, setCategory] = useState<string | null>(null);
  const [materials, setMaterials] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceMin, setPriceMin] = useState<number | null>(null);
  const [priceMax, setPriceMax] = useState<number | null>(null);
  const [sort, setSort] = useState<SortMode>('relevance');

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [wishlist, setWishlist] = useState<Set<number>>(() => new Set());
  const [wishlistMode, setWishlistMode] = useState(false);

  // Reset pagination whenever the result set meaningfully changes. This is the
  // "adjust state during render" pattern (react.dev/learn/you-might-not-need-an-
  // effect) — no effect, no cascading render, no flash of a stale page length.
  const resetKey = [
    query,
    category ?? '',
    materials.join(','),
    inStockOnly,
    priceMin ?? '',
    priceMax ?? '',
    sort,
    wishlistMode,
  ].join('|');
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setVisibleCount(PAGE_SIZE);
  }

  const engine = useMemo(() => createSearchEngine(products), [products]);

  const filters: Filters = useMemo(
    () => ({ category, materials, inStockOnly, priceMin, priceMax }),
    [category, materials, inStockOnly, priceMin, priceMax],
  );

  const outcome = useMemo(() => engine.search({ query, filters, sort }), [engine, query, filters, sort]);

  const displayed = useMemo(
    () => (wishlistMode ? outcome.items.filter((product) => wishlist.has(product.id)) : outcome.items),
    [outcome, wishlistMode, wishlist],
  );

  const visibleItems = displayed.slice(0, visibleCount);
  const hasMore = displayed.length > visibleCount;

  const toggleWish = useCallback((id: number) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleMaterial = useCallback((name: string) => {
    setMaterials((prev) => (prev.includes(name) ? prev.filter((m) => m !== name) : [...prev, name]));
  }, []);

  const loadMore = useCallback(() => setVisibleCount((count) => count + PAGE_SIZE), []);

  const handlePriceChange = useCallback((bound: 'min' | 'max', value: number | null) => {
    if (bound === 'min') setPriceMin(value);
    else setPriceMax(value);
  }, []);

  const clearAll = useCallback(() => {
    setRawQuery('');
    setCategory(null);
    setMaterials([]);
    setInStockOnly(false);
    setPriceMin(null);
    setPriceMax(null);
  }, []);

  const pickSuggestion = useCallback((term: string) => {
    setRawQuery(term);
    setWishlistMode(false);
    scrollToTop();
  }, []);

  const removePriceIntent = useCallback(() => {
    setRawQuery((current) => parsePriceIntent(current).text);
  }, []);

  const catalogTotal = products.length;

  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        searchValue={rawQuery}
        onSearchChange={setRawQuery}
        onSearchClear={() => setRawQuery('')}
        categories={facets.categories}
        activeCategory={category}
        onCategoryChange={setCategory}
        wishlistCount={wishlist.size}
        wishlistActive={wishlistMode}
        onToggleWishlist={() => setWishlistMode((on) => !on)}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-7 sm:px-6 sm:py-9">
        {status === 'loading' && (
          <div className="flex flex-col gap-8">
            <div className="skeleton h-9 w-64 rounded-full" />
            <GridSkeleton />
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <h2 className="text-xl font-semibold text-ink">Couldn&apos;t load the catalog</h2>
            <p className="max-w-sm text-[14.5px] text-muted">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="focus-ring rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && (
          <div className="flex flex-col gap-6">
            {!wishlistMode && (
              <MaterialRail materials={facets.materials} selected={materials} onToggle={toggleMaterial} />
            )}

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <ResultCount
                  total={displayed.length}
                  catalogTotal={catalogTotal}
                  corrections={outcome.corrections}
                  wishlistMode={wishlistMode}
                />
                <FilterToolbar
                  sort={sort}
                  onSortChange={setSort}
                  priceMin={priceMin}
                  priceMax={priceMax}
                  onPriceChange={handlePriceChange}
                  inStockOnly={inStockOnly}
                  onInStockChange={setInStockOnly}
                />
              </div>

              <ActiveFilters
                materials={materials}
                category={category}
                priceMin={priceMin}
                priceMax={priceMax}
                inStockOnly={inStockOnly}
                priceIntent={outcome.priceIntent}
                onRemoveMaterial={toggleMaterial}
                onClearCategory={() => setCategory(null)}
                onClearPrice={() => {
                  setPriceMin(null);
                  setPriceMax(null);
                }}
                onClearInStock={() => setInStockOnly(false)}
                onRemovePriceIntent={removePriceIntent}
                onClearAll={clearAll}
              />
            </div>

            {visibleItems.length > 0 ? (
              <ProductGrid
                items={visibleItems}
                tokens={outcome.tokens}
                wishlist={wishlist}
                onToggleWish={toggleWish}
                hasMore={hasMore}
                shownCount={visibleItems.length}
                totalCount={displayed.length}
                onLoadMore={loadMore}
              />
            ) : (
              <EmptyState
                query={rawQuery}
                suggestions={SUGGESTIONS}
                onPick={pickSuggestion}
                wishlistMode={wishlistMode}
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-4 py-8 text-center text-[13px] text-faint sm:px-6">
          <p className="font-medium text-muted">Maison — a product-discovery demo</p>
          <p>{catalogTotal > 0 ? `${catalogTotal.toLocaleString()} curated pieces · ` : ''}forgiving search, gracefully messy data</p>
        </div>
      </footer>
    </div>
  );
}
