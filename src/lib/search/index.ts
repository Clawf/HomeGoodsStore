/**
 * Search engine factory — the seam between the UI and the search implementation.
 *
 * The app only ever calls `createSearchEngine(products)` and the `SearchEngine`
 * interface. To move search server-side later, you'd implement `SearchEngine`
 * against an API (debounced fetch to `/api/search`, returning the same
 * `SearchOutcome`) and swap the one line below — no component changes required.
 */

import type { Product } from '@/types/product';
import { createLocalSearchEngine } from './localSearchEngine';
import type { SearchEngine } from './types';

export function createSearchEngine(products: Product[]): SearchEngine {
  return createLocalSearchEngine(products);
}

export type {
  Filters,
  PriceIntent,
  SearchEngine,
  SearchOutcome,
  SearchParams,
  SortMode,
  SpellingCorrection,
} from './types';
export { DEFAULT_FILTERS } from './types';
