/**
 * Natural-language price intent.
 *
 * Lets a shopper type the way they think — "oak under $300", "over 1000",
 * "lamp between $50 and 150" — and have the price constraint lifted out of the
 * query, shown as a removable chip, while the rest of the words drive the text
 * search. This is what makes the search feel like it understands intent rather
 * than just matching characters.
 */

export interface ParsedQuery {
  /** The query with any price phrases removed. */
  text: string;
  min: number | null;
  max: number | null;
}

function parseAmount(raw: string): number | null {
  const value = Number.parseFloat(raw.replace(/,/g, ''));
  return Number.isFinite(value) ? value : null;
}

const AMOUNT = '([0-9][0-9,]*(?:\\.[0-9]+)?)';
// Word keywords are anchored on a \b word boundary so real catalog words like
// "cover", "discover", or "leftover" aren't misread as "over" (which would apply
// a phantom price filter and mangle the query). The < / > operators, not being
// word characters, need no boundary.
const BETWEEN = new RegExp(`\\bbetween\\s*\\$?\\s*${AMOUNT}\\s*(?:and|to|-)\\s*\\$?\\s*${AMOUNT}`, 'g');
const MAX = new RegExp(`(?:\\b(?:under|below|less than|cheaper than|up to)|<)\\s*\\$?\\s*${AMOUNT}`, 'g');
const MIN = new RegExp(`(?:\\b(?:over|above|more than|at least)|>)\\s*\\$?\\s*${AMOUNT}`, 'g');

/**
 * Pull price intent out of a raw query string. Order matters: ranges are
 * matched first, then max ("under"), then min ("over"). Whatever phrases are
 * consumed are stripped from `text` so they don't also run as search terms.
 */
export function parsePriceIntent(raw: string): ParsedQuery {
  let text = ` ${raw.toLowerCase()} `;
  let min: number | null = null;
  let max: number | null = null;

  text = text.replace(BETWEEN, (_match, lo: string, hi: string) => {
    const a = parseAmount(lo);
    const b = parseAmount(hi);
    if (a != null && b != null) {
      min = Math.min(a, b);
      max = Math.max(a, b);
    }
    return ' ';
  });

  text = text.replace(MAX, (_match, amount: string) => {
    const value = parseAmount(amount);
    if (value != null) max = value;
    return ' ';
  });

  text = text.replace(MIN, (_match, amount: string) => {
    const value = parseAmount(amount);
    if (value != null) min = value;
    return ' ';
  });

  return { text: text.replace(/\s+/g, ' ').trim(), min, max };
}
