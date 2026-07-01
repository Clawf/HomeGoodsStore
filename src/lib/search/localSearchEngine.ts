/**
 * The in-browser search engine.
 *
 * Instantiated once with the full catalog; it precomputes a fuzzy vocabulary and
 * then answers queries synchronously over the in-memory array — which is what
 * makes results feel instant. All the ranking intelligence lives here:
 *
 *   1. Parse price intent out of the query ("oak under $300").
 *   2. Resolve each remaining token, auto-correcting obvious typos.
 *   3. Filter with AND semantics across every field, plus the facet filters.
 *   4. Rank by relevance (or the chosen sort), with a quality-aware default.
 */

import type { Product } from '@/types/product';
import { buildVocabulary, type Vocabulary } from './fuzzy';
import { parsePriceIntent } from './priceIntent';
import type {
  Filters,
  PriceIntent,
  SearchEngine,
  SearchOutcome,
  SearchParams,
  SortMode,
  SpellingCorrection,
} from './types';

// Field weights — a title hit is worth far more than a description hit. This is
// the ranking's backbone: title > tag/material > brand > category > description.
const WEIGHT = {
  title: 10,
  tag: 6,
  facet: 6, // exact material / style / type
  brand: 4,
  category: 3,
  description: 1,
  phrase: 8, // full multi-word phrase found in the title
} as const;

function resolveTokens(
  rawTokens: string[],
  vocab: Vocabulary,
): { tokens: string[]; corrections: SpellingCorrection[] } {
  const tokens: string[] = [];
  const corrections: SpellingCorrection[] = [];

  for (const token of rawTokens) {
    if (vocab.has(token)) {
      tokens.push(token);
      continue;
    }
    const corrected = vocab.correct(token);
    if (corrected && corrected !== token) {
      tokens.push(corrected);
      corrections.push({ from: token, to: corrected });
    } else {
      // No match and nothing close — keep it so the query honestly returns nothing.
      tokens.push(token);
    }
  }

  return { tokens, corrections };
}

function passesFilters(product: Product, filters: Filters, intent: PriceIntent): boolean {
  if (filters.category && product.category !== filters.category) return false;
  if (filters.inStockOnly && !product.inStock) return false;
  if (filters.materials.length > 0 && (product.material == null || !filters.materials.includes(product.material))) {
    return false;
  }

  // A price constraint on an item with no known price can't be satisfied.
  const min = maxDefined(filters.priceMin, intent.min);
  const max = minDefined(filters.priceMax, intent.max);
  if (min != null) {
    if (product.price == null || product.price < min) return false;
  }
  if (max != null) {
    if (product.price == null || product.price > max) return false;
  }
  return true;
}

/** The tighter of two lower bounds (explicit filter vs. parsed intent). */
function maxDefined(a: number | null, b: number | null): number | null {
  if (a == null) return b;
  if (b == null) return a;
  return Math.max(a, b);
}

/** The tighter of two upper bounds. */
function minDefined(a: number | null, b: number | null): number | null {
  if (a == null) return b;
  if (b == null) return a;
  return Math.min(a, b);
}

function matchesTokens(product: Product, tokens: string[]): boolean {
  for (const token of tokens) {
    if (!product.searchBlob.includes(token)) return false;
  }
  return true;
}

/**
 * Relevance score for a product against the active tokens. With no query, this
 * degrades to a quality signal (in stock + well rated + well reviewed) so the
 * default browse order still leads with the best of the catalog.
 */
function scoreProduct(product: Product, tokens: string[]): number {
  if (tokens.length === 0) {
    let score = 0;
    if (product.inStock) score += 2;
    if (product.rating != null) score += (product.rating - 3) * 2;
    score += Math.min(product.reviews / 600, 3);
    return score;
  }

  let score = 0;
  for (const token of tokens) {
    if (product.normTitle.includes(token)) score += WEIGHT.title;
    if (product.normTags.includes(token)) score += WEIGHT.tag;
    if (product.material === token || product.style === token || product.type === token) score += WEIGHT.facet;
    if (product.normBrand.includes(token)) score += WEIGHT.brand;
    if (product.normCategory.includes(token)) score += WEIGHT.category;
    else if (product.normDescription.includes(token)) score += WEIGHT.description;
  }

  if (tokens.length > 1 && product.normTitle.includes(tokens.join(' '))) score += WEIGHT.phrase;

  // Quality-aware nudges: reward stock/rating/reviews, gently sink the rest.
  score += product.inStock ? 2 : -4;
  if (product.rating != null) score += (product.rating - 3) * 1.3;
  score += Math.min(product.reviews / 600, 2.5);
  if (product.price == null) score -= 1;

  return score;
}

type Comparator = (a: Product, b: Product) => number;

const byId: Comparator = (a, b) => a.id - b.id;

const COMPARATORS: Record<Exclude<SortMode, 'relevance'>, Comparator> = {
  'price-asc': (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity) || byId(a, b),
  'price-desc': (a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity) || byId(a, b),
  // Unrated always sinks to the bottom, never floats on a null.
  rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1) || b.reviews - a.reviews || byId(a, b),
  reviews: (a, b) => b.reviews - a.reviews || byId(a, b),
  newest: (a, b) => b.releasedAtTime - a.releasedAtTime || byId(a, b),
};

function sortItems(items: Product[], sort: SortMode, tokens: string[]): Product[] {
  if (sort !== 'relevance') {
    return items.sort(COMPARATORS[sort]);
  }
  // Decorate-sort-undecorate so each score is computed exactly once.
  return items
    .map((product) => ({ product, score: scoreProduct(product, tokens) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.product.inStock) - Number(a.product.inStock) ||
        (b.product.rating ?? -1) - (a.product.rating ?? -1) ||
        b.product.reviews - a.product.reviews ||
        byId(a.product, b.product),
    )
    .map((entry) => entry.product);
}

export function createLocalSearchEngine(products: Product[]): SearchEngine {
  const vocab = buildVocabulary(products);

  return {
    search({ query, filters, sort }: SearchParams): SearchOutcome {
      const parsed = parsePriceIntent(query);
      const priceIntent: PriceIntent = { min: parsed.min, max: parsed.max };

      const rawTokens = parsed.text.split(' ').filter((token) => token.length > 0);
      const { tokens, corrections } = resolveTokens(rawTokens, vocab);

      const matched = products.filter(
        (product) => passesFilters(product, filters, priceIntent) && matchesTokens(product, tokens),
      );

      const items = sortItems(matched, sort, tokens);

      return { items, total: items.length, tokens, priceIntent, corrections };
    },
  };
}
