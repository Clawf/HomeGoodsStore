import { prepareProduct } from '@/lib/normalize';
import type { Product, RawProduct } from '@/types/product';

// A fixed "now" so `isNew` is deterministic across test runs.
const NOW = Date.parse('2026-07-01T00:00:00Z');

export function makeRaw(overrides: Partial<RawProduct> = {}): RawProduct {
  return {
    id: 1,
    title: 'Wide Oak Mirror',
    brand: 'Test Brand',
    category: 'Decor',
    tags: [],
    price: 100,
    rating: 4,
    reviews: 100,
    inStock: true,
    releasedAt: '2020-01-01',
    image: null,
    imageWidth: null,
    imageHeight: null,
    description: null,
    ...overrides,
  };
}

/** Build a normalized Product from partial raw fields, via the real pipeline. */
export function makeProduct(overrides: Partial<RawProduct> = {}): Product {
  return prepareProduct(makeRaw(overrides), NOW);
}
