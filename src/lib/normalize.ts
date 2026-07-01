/**
 * Data normalization — the single place where messy raw records become clean,
 * display-ready `Product` objects.
 *
 * Every derived field the UI or search relies on is computed here, once, at load
 * time. Doing it up front keeps search/sort/render cheap and guarantees the rest
 * of the app never has to reason about string prices, stray casing, or nulls.
 */

import type { Product, RawProduct } from '@/types/product';
import { MATERIALS, STYLES } from './taxonomy';

/**
 * Lowercase and strip a string down to searchable tokens. Keeps `.`, `$` and `-`
 * so that prices ("$300") and hyphenated styles ("hand-thrown") survive.
 * Accepts `unknown` because the source data is not to be trusted.
 */
export function normalizeText(input: unknown): string {
  if (input == null) return '';
  return String(input)
    .toLowerCase()
    .replace(/[^a-z0-9.$\- ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Present a title nicely regardless of how it arrived: "  VINTAGE OAK BIN " and
 * "vintage oak bin" both become "Vintage Oak Bin". Capitalizes after spaces and
 * hyphens so "hand-thrown" reads as "Hand-Thrown".
 */
export function toTitleCase(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/(^|[\s-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

/**
 * Coerce a messy price into a positive number, or null when it is missing/zero.
 * Handles numbers, comma-strings ("1,081.43"), null, and 0 — never returns NaN.
 * A zero price is treated as "unknown" so it renders as "Price on request"
 * rather than a misleading "$0.00".
 */
export function cleanPrice(price: unknown): number | null {
  if (typeof price === 'number') {
    return Number.isFinite(price) && price > 0 ? price : null;
  }
  if (typeof price === 'string') {
    const parsed = Number.parseFloat(price.replace(/[^0-9.]/g, ''));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

/** Parse an ISO date to epoch ms for sorting; 0 for anything unparseable. */
export function parseReleaseTime(value: unknown): number {
  if (typeof value !== 'string') return 0;
  const time = Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
}

/** Items released within this window get a "New" badge. */
export const NEW_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;

/** The material named in the title, or null if (unexpectedly) absent. */
function extractMaterial(titleWords: string[]): string | null {
  for (const material of MATERIALS) {
    if (titleWords.includes(material)) return material;
  }
  return null;
}

/** The leading style descriptor. Prefers the first word, then any position. */
function extractStyle(titleWords: string[]): string | null {
  const first = titleWords[0];
  if (first && (STYLES as readonly string[]).includes(first)) return first;
  for (const style of STYLES) {
    if (titleWords.includes(style)) return style;
  }
  return null;
}

/**
 * Turn one raw record into a normalized `Product`. Defensive throughout: tags
 * that are not arrays, non-boolean stock flags, and null everything are all
 * tolerated.
 */
export function prepareProduct(raw: RawProduct, now: number): Product {
  const normTitle = normalizeText(raw.title);
  const titleWords = normTitle.split(' ').filter(Boolean);

  const material = extractMaterial(titleWords);
  const style = extractStyle(titleWords);
  const type = titleWords[titleWords.length - 1] ?? '';

  const tags = Array.isArray(raw.tags) ? raw.tags.filter((t): t is string => typeof t === 'string') : [];

  const normBrand = normalizeText(raw.brand);
  const normCategory = normalizeText(raw.category);
  const normTags = tags.map(normalizeText).filter(Boolean);
  const normDescription = normalizeText(raw.description);

  const releasedAtTime = parseReleaseTime(raw.releasedAt);

  const searchBlob = [
    normTitle,
    normBrand,
    normCategory,
    normTags.join(' '),
    normDescription,
    material ?? '',
    style ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const searchWords = Array.from(new Set(searchBlob.split(' ').filter((w) => w.length >= 2)));

  return {
    id: raw.id,
    rawTitle: raw.title,
    title: toTitleCase(raw.title),
    brand: typeof raw.brand === 'string' ? raw.brand : '',
    category: typeof raw.category === 'string' ? raw.category : '',
    tags,
    price: cleanPrice(raw.price),
    rating: typeof raw.rating === 'number' && Number.isFinite(raw.rating) ? raw.rating : null,
    reviews: typeof raw.reviews === 'number' && Number.isFinite(raw.reviews) ? raw.reviews : 0,
    inStock: Boolean(raw.inStock),
    releasedAt: typeof raw.releasedAt === 'string' ? raw.releasedAt : '',
    releasedAtTime,
    isNew: releasedAtTime > now - NEW_WINDOW_MS,
    image: typeof raw.image === 'string' && raw.image.length > 0 ? raw.image : null,
    imageWidth: typeof raw.imageWidth === 'number' ? raw.imageWidth : null,
    imageHeight: typeof raw.imageHeight === 'number' ? raw.imageHeight : null,
    description: typeof raw.description === 'string' && raw.description.trim() ? raw.description : null,
    material,
    style,
    type,
    searchBlob,
    searchWords,
    normTitle,
    normBrand,
    normCategory,
    normTags,
    normDescription,
  };
}

// ---------------------------------------------------------------------------
// Facets — the filter options, derived from whatever is actually in the data.
// ---------------------------------------------------------------------------

export interface Facets {
  /** Distinct categories, alphabetical. */
  categories: string[];
  /** Materials present in the data, most common first, with counts. */
  materials: { name: string; count: number }[];
  /** Distinct brands, alphabetical. */
  brands: string[];
  /** Min/max of known prices, for the price-range control. */
  priceBounds: { min: number; max: number };
}

export function buildFacets(products: Product[]): Facets {
  const categories = new Set<string>();
  const brands = new Set<string>();
  const materialCounts = new Map<string, number>();
  let min = Infinity;
  let max = 0;

  for (const product of products) {
    if (product.category) categories.add(product.category);
    if (product.brand) brands.add(product.brand);
    if (product.material) {
      materialCounts.set(product.material, (materialCounts.get(product.material) ?? 0) + 1);
    }
    if (product.price != null) {
      if (product.price < min) min = product.price;
      if (product.price > max) max = product.price;
    }
  }

  // Preserve the taxonomy's natural ordering, but only surface materials that
  // actually exist, sorted by how common they are.
  const materials = MATERIALS.filter((name) => materialCounts.has(name))
    .map((name) => ({ name, count: materialCounts.get(name) ?? 0 }))
    .sort((a, b) => b.count - a.count);

  return {
    categories: Array.from(categories).sort((a, b) => a.localeCompare(b)),
    materials,
    brands: Array.from(brands).sort((a, b) => a.localeCompare(b)),
    priceBounds: {
      min: Number.isFinite(min) ? Math.floor(min) : 0,
      max: max > 0 ? Math.ceil(max) : 0,
    },
  };
}
