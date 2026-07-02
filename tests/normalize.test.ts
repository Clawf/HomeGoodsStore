import { describe, expect, it } from 'vitest';
import { cleanPrice, normalizeText, prepareProduct, toTitleCase } from '@/lib/normalize';
import { makeRaw } from './helpers';

describe('cleanPrice', () => {
  it('keeps a positive number as-is', () => {
    expect(cleanPrice(1081.43)).toBe(1081.43);
  });

  it('parses a comma-string into a number', () => {
    expect(cleanPrice('1,081.43')).toBe(1081.43);
  });

  it('parses a plain numeric string', () => {
    expect(cleanPrice('377.63')).toBe(377.63);
  });

  it('treats null, 0, and negatives as unknown (null), never NaN', () => {
    expect(cleanPrice(null)).toBeNull();
    expect(cleanPrice(0)).toBeNull();
    expect(cleanPrice(-5)).toBeNull();
  });

  it('returns null for non-numeric junk', () => {
    expect(cleanPrice('abc')).toBeNull();
    expect(cleanPrice(undefined)).toBeNull();
  });
});

describe('toTitleCase', () => {
  it('trims, collapses, and re-cases a stray-cased title', () => {
    expect(toTitleCase('  VINTAGE OAK BIN ')).toBe('Vintage Oak Bin');
  });

  it('capitalizes after hyphens', () => {
    expect(toTitleCase('hand-thrown steel sideboard')).toBe('Hand-Thrown Steel Sideboard');
  });

  it('cases an all-lowercase title', () => {
    expect(toTitleCase('wide oak mirror')).toBe('Wide Oak Mirror');
  });
});

describe('normalizeText', () => {
  it('lowercases and collapses whitespace for search', () => {
    expect(normalizeText('  VINTAGE OAK BIN ')).toBe('vintage oak bin');
    expect(normalizeText('Wide   Oak  Mirror')).toBe('wide oak mirror');
  });
});

describe('prepareProduct', () => {
  it('normalizes a messy record end-to-end', () => {
    const product = prepareProduct(makeRaw({ title: '  VINTAGE OAK BIN ', price: '1,081.43', rating: null }), Date.now());
    expect(product.title).toBe('Vintage Oak Bin');
    expect(product.price).toBe(1081.43);
    expect(product.rating).toBeNull();
    expect(product.material).toBe('oak');
    expect(product.type).toBe('bin');
  });
});
