'use client';

import { useEffect, useMemo, useState } from 'react';
import { buildFacets, prepareProduct, type Facets } from '@/lib/normalize';
import type { Product, RawProduct } from '@/types/product';

export type CatalogStatus = 'loading' | 'ready' | 'error';

interface CatalogState {
  status: CatalogStatus;
  products: Product[];
  error: string | null;
}

/**
 * Loads and normalizes the catalog once, client-side.
 *
 * The whole dataset (~4,000 items) is fetched from `/items.json` and normalized
 * up front so search stays instant afterwards. Fetching on the client keeps the
 * page a static shell (great for hosting) and mirrors how a real store might
 * hydrate a cached catalog. Swapping to a server/API source later means changing
 * only this hook.
 */
export function useCatalog(): CatalogState & { facets: Facets } {
  const [state, setState] = useState<CatalogState>({
    status: 'loading',
    products: [],
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch('/items.json');
        if (!response.ok) {
          throw new Error(`Failed to load catalog (${response.status})`);
        }
        const raw: RawProduct[] = await response.json();
        // Capture "now" once here (in an effect, not during render) so newness
        // is stable for the session and normalize.ts stays pure/testable.
        const now = Date.now();
        const products = raw.map((item) => prepareProduct(item, now));
        if (!cancelled) {
          setState({ status: 'ready', products, error: null });
        }
      } catch (error) {
        if (!cancelled) {
          setState({
            status: 'error',
            products: [],
            error: error instanceof Error ? error.message : 'Something went wrong',
          });
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const facets = useMemo(() => buildFacets(state.products), [state.products]);

  return { ...state, facets };
}
