/**
 * Search contract.
 *
 * The UI talks to an opaque `SearchEngine` — it never reaches into the local
 * implementation. That boundary is deliberate: today the engine runs entirely
 * in the browser over an in-memory array (instant, no network), but it could be
 * swapped for one backed by a `/api/search` route or a service like Algolia
 * without touching a single component. See `createSearchEngine` in `index.ts`.
 */

import type { Product } from '@/types/product';

export type SortMode = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'reviews' | 'newest';

export interface Filters {
  /** Selected category, or null for "all". */
  category: string | null;
  /** Selected materials (OR within the facet). */
  materials: string[];
  /** Hide out-of-stock items entirely. */
  inStockOnly: boolean;
  /** Explicit price-range control (independent of query-parsed intent). */
  priceMin: number | null;
  priceMax: number | null;
}

export const DEFAULT_FILTERS: Filters = {
  category: null,
  materials: [],
  inStockOnly: false,
  priceMin: null,
  priceMax: null,
};

/** A price constraint parsed out of natural language, e.g. "oak under $300". */
export interface PriceIntent {
  min: number | null;
  max: number | null;
}

/** A typo that was auto-corrected, surfaced to the user as "showing results for…". */
export interface SpellingCorrection {
  from: string;
  to: string;
}

export interface SearchParams {
  query: string;
  filters: Filters;
  sort: SortMode;
}

export interface SearchOutcome {
  /** All matches, filtered and sorted (not yet paginated). */
  items: Product[];
  /** Number of matches — the "of N" for the result count. */
  total: number;
  /** Effective query tokens, used to highlight matches in the results. */
  tokens: string[];
  /** Price constraints lifted out of the query text. */
  priceIntent: PriceIntent;
  /** Any typo corrections applied to the query. */
  corrections: SpellingCorrection[];
}

export interface SearchEngine {
  search(params: SearchParams): SearchOutcome;
}
