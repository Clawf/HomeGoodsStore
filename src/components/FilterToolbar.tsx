'use client';

import type { SortMode } from '@/lib/search';
import { CheckIcon } from './icons';
import { Select } from './Select';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'relevance', label: 'Sort: Best match' },
  { value: 'price-asc', label: 'Price: Low to high' },
  { value: 'price-desc', label: 'Price: High to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'reviews', label: 'Most reviewed' },
  { value: 'newest', label: 'Newest' },
];

interface FilterToolbarProps {
  sort: SortMode;
  onSortChange: (sort: SortMode) => void;
  priceMin: number | null;
  priceMax: number | null;
  onPriceChange: (bound: 'min' | 'max', value: number | null) => void;
  inStockOnly: boolean;
  onInStockChange: (value: boolean) => void;
}

function parsePrice(raw: string): number | null {
  if (raw.trim() === '') return null;
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/** Sort, price-range, and in-stock controls. */
export function FilterToolbar({
  sort,
  onSortChange,
  priceMin,
  priceMax,
  onPriceChange,
  inStockOnly,
  onInStockChange,
}: FilterToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Select label="Sort by" value={sort} options={SORT_OPTIONS} onChange={onSortChange} />

      <div className="flex h-10 items-center gap-1.5 rounded-full border border-line-strong bg-bg pl-3.5 pr-2 text-[13.5px]">
        <span className="text-faint">$</span>
        <input
          type="number"
          min={0}
          inputMode="numeric"
          value={priceMin ?? ''}
          onChange={(event) => onPriceChange('min', parsePrice(event.target.value))}
          placeholder="Min"
          aria-label="Minimum price"
          className="w-14 bg-transparent text-ink outline-none placeholder:text-faint [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="text-faint">–</span>
        <input
          type="number"
          min={0}
          inputMode="numeric"
          value={priceMax ?? ''}
          onChange={(event) => onPriceChange('max', parsePrice(event.target.value))}
          placeholder="Max"
          aria-label="Maximum price"
          className="w-14 bg-transparent text-ink outline-none placeholder:text-faint [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={inStockOnly}
        onClick={() => onInStockChange(!inStockOnly)}
        className={`focus-ring flex h-10 items-center gap-2 rounded-full border px-4 text-[13.5px] font-medium transition-colors ${
          inStockOnly
            ? 'border-accent bg-accent-soft text-accent-ink'
            : 'border-line-strong bg-bg text-muted hover:border-faint hover:text-ink'
        }`}
      >
        <span
          className={`grid h-4 w-4 place-items-center rounded-[5px] border transition-colors ${
            inStockOnly ? 'border-accent bg-accent text-white' : 'border-line-strong bg-bg text-transparent'
          }`}
        >
          <CheckIcon size={12} strokeWidth={2.5} />
        </span>
        In stock only
      </button>
    </div>
  );
}
