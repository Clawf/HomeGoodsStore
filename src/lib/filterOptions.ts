import type { SortMode } from '@/lib/search';

/**
 * The filter-bar option sets (from the design). Price is a set of presets that
 * map onto the engine's numeric min/max filter; sort maps onto SortMode.
 */

export interface PricePreset {
  id: string;
  label: string;
  min: number | null;
  max: number | null;
}

export const PRICE_PRESETS: PricePreset[] = [
  { id: 'any', label: 'Any price', min: null, max: null },
  { id: 'u50', label: 'Under $50', min: null, max: 50 },
  { id: '50-150', label: '$50 – $150', min: 50, max: 150 },
  { id: '150-400', label: '$150 – $400', min: 150, max: 400 },
  { id: '400+', label: '$400 & up', min: 400, max: null },
];

export function pricePresetById(id: string): PricePreset {
  return PRICE_PRESETS.find((preset) => preset.id === id) ?? PRICE_PRESETS[0];
}

export const SORT_OPTIONS: { id: SortMode; label: string }[] = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'rating', label: 'Top rated' },
  { id: 'reviews', label: 'Most reviewed' },
  { id: 'newest', label: 'Newest' },
];

/** Suggested terms shown on empty search focus and in the empty state. */
export const POPULAR_SEARCHES = ['Rattan tray', 'Oak mirror', 'Brass lamp', 'Linen cushion', 'Velvet chair', 'Marble tray'];
