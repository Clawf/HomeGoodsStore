import { describe, expect, it } from 'vitest';
import { createSearchEngine, DEFAULT_FILTERS, type SearchParams } from '@/lib/search';
import { makeProduct } from './helpers';

function search(products: ReturnType<typeof makeProduct>[], params: Partial<SearchParams> & { query: string }) {
  const engine = createSearchEngine(products);
  return engine.search({ filters: DEFAULT_FILTERS, sort: 'relevance', ...params });
}

describe('field-weighted ranking', () => {
  it('ranks a title match above a description-only match', () => {
    const titleMatch = makeProduct({ id: 1, title: 'Brushed Oak Lantern' });
    const descMatch = makeProduct({ id: 2, title: 'Wide Brass Vase', description: 'A lantern-inspired accent piece.' });

    const { items } = search([descMatch, titleMatch], { query: 'lantern' });

    expect(items).toHaveLength(2);
    expect(items[0].id).toBe(1); // the title hit wins regardless of input order
  });
});

describe('matching', () => {
  it('AND-matches: a term absent everywhere yields no results', () => {
    const { items, total } = search([makeProduct({ title: 'Wide Oak Mirror' })], { query: 'zzznope' });
    expect(total).toBe(0);
    expect(items).toHaveLength(0);
  });

  it('requires every token to match (multi-word AND)', () => {
    const products = [
      makeProduct({ id: 1, title: 'Brushed Oak Table' }),
      makeProduct({ id: 2, title: 'Wide Brass Lamp' }),
    ];
    const { items } = search(products, { query: 'oak lamp' });
    expect(items).toHaveLength(0); // no single item has both "oak" and "lamp"
  });
});

describe('quality-aware sorting', () => {
  it('sorts unrated items last under "Top rated"', () => {
    const products = [
      makeProduct({ id: 1, title: 'Wide Oak Mirror', rating: null, reviews: 0 }),
      makeProduct({ id: 2, title: 'Tall Oak Shelf', rating: 5, reviews: 500 }),
    ];
    const { items } = search(products, { query: '', sort: 'rating' });
    expect(items[0].id).toBe(2); // rated first
    expect(items[items.length - 1].rating).toBeNull(); // unrated last
  });
});

describe('natural-language price intent', () => {
  it('applies a parsed "under" bound to filter results', () => {
    const products = [
      makeProduct({ id: 1, title: 'Wide Oak Mirror', price: 250 }),
      makeProduct({ id: 2, title: 'Tall Oak Shelf', price: 500 }),
    ];
    const { items, priceIntent } = search(products, { query: 'oak under $300' });
    expect(priceIntent.max).toBe(300);
    expect(items.every((p) => (p.price ?? Infinity) <= 300)).toBe(true);
    expect(items.map((p) => p.id)).toContain(1);
    expect(items.map((p) => p.id)).not.toContain(2);
  });
});
