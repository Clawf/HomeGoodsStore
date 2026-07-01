/**
 * Light fuzzy tolerance for typos.
 *
 * Rather than reach for a fuzzy-search dependency, we take a small, targeted
 * approach that fits this dataset: build a vocabulary of every word in the
 * catalog once, and when a query token matches nothing, snap it to the closest
 * real word within a tiny edit budget. "rattน" → "rattan", "vevlet" → "velvet".
 *
 * Why correct-then-match instead of scoring every item fuzzily:
 *   - It's fast. Correction touches the vocabulary (~1.5k words), bucketed by
 *     length, not all 4,000 items. Exact substring matching then stays O(items).
 *   - It's explainable. We can tell the user "showing results for 'velvet'".
 *   - It avoids the false positives a low fuzzy threshold sprays across a large
 *     catalog.
 */

import type { Product } from '@/types/product';

export interface Vocabulary {
  /** True if some catalog word contains `token` as a substring (so it will match). */
  has(token: string): boolean;
  /** Closest real word within the edit budget, or null if the token isn't a typo we can fix. */
  correct(token: string): string | null;
}

/**
 * Optimal String Alignment (Damerau) edit distance with an early exit.
 *
 * Like Levenshtein but counts an adjacent transposition ("vevlet" → "velvet")
 * as a single edit — transpositions are one of the most common typos, and plain
 * Levenshtein would over-charge them at 2. Early-exits as soon as the best
 * possible distance for a row exceeds `max`, so most comparisons bail fast.
 */
export function boundedEditDistance(a: string, b: string, max: number): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > max) return max + 1;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  let prevPrev = new Array<number>(lenB + 1).fill(0); // row i-2 (for transpositions)
  let prev = new Array<number>(lenB + 1);
  let curr = new Array<number>(lenB + 1);
  for (let j = 0; j <= lenB; j++) prev[j] = j;

  for (let i = 1; i <= lenA; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const charA = a.charCodeAt(i - 1);
    for (let j = 1; j <= lenB; j++) {
      const charB = b.charCodeAt(j - 1);
      const cost = charA === charB ? 0 : 1;
      let value = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && charA === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === charB) {
        value = Math.min(value, prevPrev[j - 2] + 1);
      }
      curr[j] = value;
      if (value < rowMin) rowMin = value;
    }
    if (rowMin > max) return max + 1;
    const recycled = prevPrev;
    prevPrev = prev;
    prev = curr;
    curr = recycled;
  }
  return prev[lenB];
}

/** How many edits we'll forgive for a token of a given length. */
function editBudget(length: number): number {
  if (length >= 7) return 2;
  if (length >= 4) return 1;
  return 0; // too short to disambiguate a typo safely
}

export function buildVocabulary(products: Product[]): Vocabulary {
  const freq = new Map<string, number>();
  for (const product of products) {
    for (const word of product.searchWords) {
      freq.set(word, (freq.get(word) ?? 0) + 1);
    }
  }

  const words = Array.from(freq.keys());
  const wordSet = new Set(words);
  const byLength = new Map<number, string[]>();
  for (const word of words) {
    const bucket = byLength.get(word.length);
    if (bucket) bucket.push(word);
    else byLength.set(word.length, [word]);
  }

  function has(token: string): boolean {
    if (wordSet.has(token)) return true;
    for (const word of words) {
      if (word.includes(token)) return true;
    }
    return false;
  }

  function correct(token: string): string | null {
    const budget = editBudget(token.length);
    if (budget === 0) return null;

    let best: string | null = null;
    let bestDist = budget + 1;
    let bestFreq = -1;

    for (let len = token.length - budget; len <= token.length + budget; len++) {
      const bucket = byLength.get(len);
      if (!bucket) continue;
      for (const word of bucket) {
        const dist = boundedEditDistance(token, word, budget);
        if (dist > budget) continue;
        const wordFreq = freq.get(word) ?? 0;
        if (dist < bestDist || (dist === bestDist && wordFreq > bestFreq)) {
          best = word;
          bestDist = dist;
          bestFreq = wordFreq;
        }
      }
    }

    return best;
  }

  return { has, correct };
}
