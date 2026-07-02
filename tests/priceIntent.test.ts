import { describe, expect, it } from 'vitest';
import { parsePriceIntent } from '@/lib/search/priceIntent';

describe('parsePriceIntent', () => {
  it('parses "under" as a max and strips the phrase', () => {
    const parsed = parsePriceIntent('oak under $300');
    expect(parsed.max).toBe(300);
    expect(parsed.min).toBeNull();
    expect(parsed.text).toBe('oak');
  });

  it('parses "over" as a min', () => {
    const parsed = parsePriceIntent('over 1000');
    expect(parsed.min).toBe(1000);
    expect(parsed.max).toBeNull();
    expect(parsed.text).toBe('');
  });

  it('parses "between … and …" as a range', () => {
    const parsed = parsePriceIntent('between $50 and 150');
    expect(parsed.min).toBe(50);
    expect(parsed.max).toBe(150);
  });

  it('keeps the rest of the query as search text', () => {
    const parsed = parsePriceIntent('velvet chair under 400');
    expect(parsed.max).toBe(400);
    expect(parsed.text).toBe('velvet chair');
  });

  it('does NOT treat "cover 200" as a price (word-boundary fix)', () => {
    const parsed = parsePriceIntent('cover 200');
    expect(parsed.min).toBeNull();
    expect(parsed.max).toBeNull();
    expect(parsed.text).toBe('cover 200');
  });

  it('does not misread other words containing "over"/"under"', () => {
    expect(parsePriceIntent('discover 300').max).toBeNull();
    expect(parsePriceIntent('leftover 100').min).toBeNull();
  });
});
