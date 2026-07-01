/**
 * Display formatting helpers.
 *
 * These are the last line of defense against messy data leaking into the UI:
 * a null price becomes "Price on request", never "$NaN"; counts are always
 * grouped; ratings always show one decimal.
 */

const USD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const INTEGER = new Intl.NumberFormat('en-US');

/** "$1,081.43", or a graceful fallback when the price is unknown. */
export function formatPrice(price: number | null): string {
  if (price == null || !Number.isFinite(price)) return 'Price on request';
  return USD.format(price);
}

/** Compact price for filter chips: "$300", "$1,000" (drops trailing .00). */
export function formatPriceShort(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const hasCents = rounded % 1 !== 0;
  return `$${rounded.toLocaleString('en-US', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

/** Thousands-grouped integer, e.g. "4,000". */
export function formatCount(value: number): string {
  return INTEGER.format(value);
}

/** One-decimal rating, e.g. "4.5". */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/** Simple English pluralization for count labels. */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}
