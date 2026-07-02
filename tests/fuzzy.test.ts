import { describe, expect, it } from 'vitest';
import { boundedEditDistance, buildVocabulary } from '@/lib/search/fuzzy';
import { makeProduct } from './helpers';

// A small vocabulary drawn from real-shaped titles.
const vocab = buildVocabulary([
  makeProduct({ id: 1, title: 'Plush Velvet Sofa' }),
  makeProduct({ id: 2, title: 'Brushed Oak Table' }),
  makeProduct({ id: 3, title: 'Wide Brass Lamp' }),
  makeProduct({ id: 4, title: 'Modern Linen Chair' }),
]);

describe('boundedEditDistance', () => {
  it('counts an adjacent transposition as a single edit', () => {
    expect(boundedEditDistance('vevlet', 'velvet', 1)).toBe(1);
  });

  it('early-exits with max+1 once the budget is exceeded', () => {
    expect(boundedEditDistance('velvet', 'oak', 1)).toBe(2);
  });
});

describe('buildVocabulary', () => {
  it('corrects a transposition typo within the edit budget', () => {
    expect(vocab.correct('vevlet')).toBe('velvet');
  });

  it('corrects a single-substitution typo', () => {
    expect(vocab.correct('velvrt')).toBe('velvet');
  });

  it('returns null for a word with no close match', () => {
    expect(vocab.correct('qwxzij')).toBeNull();
  });

  it('has() is true for a known word', () => {
    expect(vocab.has('velvet')).toBe(true);
  });

  it('has() is false for an unknown word', () => {
    expect(vocab.has('zzznope')).toBe(false);
  });
});
