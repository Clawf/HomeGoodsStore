/**
 * Product types.
 *
 * `RawProduct` mirrors exactly what lives in `/public/items.json` — including the
 * messy variants the data intentionally contains (string/null prices, null
 * ratings, null images, stray-cased titles). Nothing downstream should trust
 * these fields directly; everything goes through `prepareProduct` first.
 *
 * `Product` is the normalized shape the UI and search engine actually consume.
 */

/** A single catalog record as it appears in the JSON file (messy on purpose). */
export interface RawProduct {
  id: number;
  title: string;
  brand: string;
  category: string;
  tags: string[];
  /** number, comma-string like "1,081.43", null, or 0. */
  price: number | string | null;
  /** 3–5, or null when the item has no reviews yet. */
  rating: number | null;
  reviews: number;
  inStock: boolean;
  /** ISO date, e.g. "2024-06-24". */
  releasedAt: string;
  /** Absolute URL, or null. Some non-null URLs point at a host that 404s. */
  image: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  description: string | null;
}

/**
 * A normalized, display-ready product.
 *
 * Derived fields (prefixed conceptually as "computed") are precomputed once at
 * load time so search/sort/render stay cheap across all 4,000 items.
 */
export interface Product {
  id: number;

  /** Original title, untouched (kept for debugging/traceability). */
  rawTitle: string;
  /** Trimmed, collapsed, Title Cased — what we render. */
  title: string;

  brand: string;
  category: string;
  tags: string[];

  /** Cleaned price in dollars, or null when unknown ("Price on request"). */
  price: number | null;
  /** 3–5, or null when unrated. */
  rating: number | null;
  reviews: number;
  inStock: boolean;

  releasedAt: string;
  /** Epoch ms for sorting; falls back to 0 for unparseable dates. */
  releasedAtTime: number;
  /** Released within the recent window (computed once at load, not during render). */
  isNew: boolean;

  image: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  description: string | null;

  /** The latent facet: the material named in the title (e.g. "oak"), or null. */
  material: string | null;
  /** Leading descriptor word (e.g. "brushed"), or null. */
  style: string | null;
  /** The product type — the last word of the title (e.g. "crate"). */
  type: string;

  // --- Normalized fields, precomputed once for cheap, exact search scoring. ---
  /** Lowercased, normalized concatenation of every searchable field (AND match). */
  searchBlob: string;
  /** Unique normalized words from `searchBlob`, used for fuzzy correction. */
  searchWords: string[];
  normTitle: string;
  normBrand: string;
  normCategory: string;
  normTags: string[];
  normDescription: string;
}
