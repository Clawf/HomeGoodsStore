'use client';

import { useCallback, useMemo, useState } from 'react';
import { useCatalog } from '@/hooks/useCatalog';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { POPULAR_SEARCHES, pricePresetById } from '@/lib/filterOptions';
import { createSearchEngine, DEFAULT_FILTERS, type Filters, type SortMode } from '@/lib/search';
import { parsePriceIntent } from '@/lib/search/priceIntent';
import { EmptyState } from './EmptyState';
import { FilterBar } from './FilterBar';
import { GridSkeleton } from './GridSkeleton';
import { Header } from './Header';
import { HeroSearch } from './HeroSearch';
import { MaterialRail } from './MaterialRail';
import { ProductGrid } from './ProductGrid';

const PAGE_SIZE = 48;

/**
 * The one client boundary for the whole experience. It owns all interaction
 * state, runs the (swappable) search engine over the in-memory catalog via
 * memos, and composes the header, hero search, filter bar, and results grid.
 */
export function DiscoveryApp() {
  const { status, products, facets, error } = useCatalog();

  const [rawQuery, setRawQuery] = useState('');
  const query = useDebouncedValue(rawQuery, 150);

  const [category, setCategory] = useState<string | null>(null);
  const [materials, setMaterials] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceId, setPriceId] = useState('any');
  const [sort, setSort] = useState<SortMode>('relevance');

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [wishlist, setWishlist] = useState<Set<number>>(() => new Set());
  const [wishlistMode, setWishlistMode] = useState(false);

  const engine = useMemo(() => createSearchEngine(products), [products]);

  const filters: Filters = useMemo(() => {
    const preset = pricePresetById(priceId);
    return { category, materials, inStockOnly, priceMin: preset.min, priceMax: preset.max };
  }, [category, materials, inStockOnly, priceId]);

  const outcome = useMemo(() => engine.search({ query, filters, sort }), [engine, query, filters, sort]);

  // Immediate (un-debounced) suggestions for the typeahead, ignoring facet
  // filters so you can jump to anything — driven by the same engine.
  const suggestionOutcome = useMemo(
    () => (rawQuery.trim() ? engine.search({ query: rawQuery, filters: DEFAULT_FILTERS, sort: 'relevance' }) : null),
    [engine, rawQuery],
  );
  const productSuggestions = useMemo(() => suggestionOutcome?.items.slice(0, 6) ?? [], [suggestionOutcome]);
  const categorySuggestions = useMemo(() => {
    const ql = rawQuery.trim().toLowerCase();
    if (!ql) return [];
    return facets.categories.filter((c) => c.toLowerCase().includes(ql));
  }, [rawQuery, facets.categories]);

  const displayed = useMemo(
    () => (wishlistMode ? outcome.items.filter((product) => wishlist.has(product.id)) : outcome.items),
    [outcome, wishlistMode, wishlist],
  );

  // Reset pagination when the result set meaningfully changes — the "adjust state
  // during render" pattern (no effect, no cascading render, no stale page length).
  const resetKey = [query, category ?? '', materials.join(','), inStockOnly, priceId, sort, wishlistMode].join('|');
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setVisibleCount(PAGE_SIZE);
  }

  const visibleItems = displayed.slice(0, visibleCount);
  const hasMore = displayed.length > visibleCount;
  const updating = rawQuery !== query;
  const ready = status === 'ready';
  const filtersActive = category != null || materials.length > 0 || inStockOnly || priceId !== 'any';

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

  const clearAll = useCallback(() => {
    setRawQuery('');
    setCategory(null);
    setMaterials([]);
    setInStockOnly(false);
    setPriceId('any');
  }, []);

  const removePriceIntent = useCallback(() => {
    setRawQuery((current) => parsePriceIntent(current).text);
  }, []);

  const scrollToResults = useCallback(() => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('discovery-results');
    if (!el) return;
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 71;
    const top = el.getBoundingClientRect().top + window.scrollY - headerH;
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const selectQueryTerm = useCallback(
    (term: string) => {
      setRawQuery(term);
      setWishlistMode(false);
      scrollToResults();
    },
    [scrollToResults],
  );

  const selectCategory = useCallback(
    (nextCategory: string) => {
      setCategory(nextCategory);
      setRawQuery('');
      setWishlistMode(false);
      scrollToResults();
    },
    [scrollToResults],
  );

  const catalogTotal = products.length;

  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        wishlistCount={wishlist.size}
        wishlistActive={wishlistMode}
        onToggleWishlist={() => setWishlistMode((on) => !on)}
      />

      <HeroSearch
        query={rawQuery}
        onQueryChange={setRawQuery}
        onClear={() => setRawQuery('')}
        updating={updating}
        ready={ready}
        productSuggestions={productSuggestions}
        tokens={suggestionOutcome?.tokens ?? []}
        categorySuggestions={categorySuggestions}
        popularSearches={POPULAR_SEARCHES}
        browseCategories={facets.categories}
        onSelectProduct={selectQueryTerm}
        onSelectCategory={selectCategory}
        onSelectPopular={selectQueryTerm}
      />

      {ready && (
        <FilterBar
          categories={facets.categories}
          activeCategory={category}
          onCategoryChange={setCategory}
          resultCount={displayed.length}
          catalogTotal={catalogTotal}
          query={query}
          corrections={outcome.corrections}
          updating={updating}
          wishlistMode={wishlistMode}
          priceIntent={outcome.priceIntent}
          onRemovePriceIntent={removePriceIntent}
          priceId={priceId}
          onPriceChange={setPriceId}
          inStockOnly={inStockOnly}
          onInStockChange={setInStockOnly}
          sort={sort}
          onSortChange={setSort}
        />
      )}

      <main className="relative mx-auto w-full max-w-[1240px] flex-1 px-4 pb-[84px] pt-7 sm:px-8">
        {updating && ready && (
          <div className="pointer-events-none absolute inset-x-4 top-0 h-0.5 overflow-hidden sm:inset-x-8" aria-hidden="true">
            <div className="animate-track-bar h-full w-[22%] rounded bg-accent" />
          </div>
        )}

        {status === 'loading' && <GridSkeleton />}

        {status === 'error' && (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <h2 className="text-xl font-bold text-ink">Couldn&apos;t load the catalog</h2>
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

        {ready && (
          <div className="flex flex-col gap-7">
            {!wishlistMode && (
              <MaterialRail materials={facets.materials} selected={materials} onToggle={toggleMaterial} />
            )}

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
                suggestions={POPULAR_SEARCHES}
                onPick={selectQueryTerm}
                onReset={clearAll}
                wishlistMode={wishlistMode}
                filtersActive={filtersActive}
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-line bg-bg">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 py-6 font-mono text-[11px] uppercase tracking-[0.13em] text-muted-2 sm:px-8">
          <span>Home Goods Store — Discovery</span>
          <span>{catalogTotal > 0 ? `${catalogTotal.toLocaleString()}+ pieces · curated` : '4,000+ pieces · curated'}</span>
        </div>
      </footer>
    </div>
  );
}
