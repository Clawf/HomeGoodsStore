'use client';

import { formatPriceShort } from '@/lib/format';
import { PRICE_PRESETS, SORT_OPTIONS } from '@/lib/filterOptions';
import type { PriceIntent, SortMode, SpellingCorrection } from '@/lib/search';
import { CategoryChips } from './CategoryChips';
import { Dropdown } from './Dropdown';
import { CloseIcon, SearchIcon } from './icons';
import { ResultCount } from './ResultCount';

interface FilterBarProps {
  categories: string[];
  activeCategory: string | null;
  onCategoryChange: (category: string | null) => void;

  resultCount: number;
  catalogTotal: number;
  query: string;
  corrections: SpellingCorrection[];
  updating: boolean;
  wishlistMode: boolean;

  priceIntent: PriceIntent;
  onRemovePriceIntent: () => void;

  priceId: string;
  onPriceChange: (id: string) => void;
  inStockOnly: boolean;
  onInStockChange: (value: boolean) => void;
  sort: SortMode;
  onSortChange: (sort: SortMode) => void;
}

function priceIntentLabel(intent: PriceIntent): string | null {
  if (intent.min != null && intent.max != null) return `${formatPriceShort(intent.min)} – ${formatPriceShort(intent.max)}`;
  if (intent.max != null) return `Under ${formatPriceShort(intent.max)}`;
  if (intent.min != null) return `Over ${formatPriceShort(intent.min)}`;
  return null;
}

/** The design's sticky filter bar: category chips, then the count + controls row. */
export function FilterBar(props: FilterBarProps) {
  const intentLabel = priceIntentLabel(props.priceIntent);

  return (
    <div id="discovery-results" className="sticky top-[var(--header-h)] z-30 border-y border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <CategoryChips
          categories={props.categories}
          active={props.activeCategory}
          onChange={props.onCategoryChange}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pb-[13px]">
          <div className="flex min-h-[20px] flex-wrap items-center gap-2.5">
            <ResultCount
              resultCount={props.resultCount}
              catalogTotal={props.catalogTotal}
              query={props.wishlistMode ? '' : props.query}
              corrections={props.corrections}
              updating={props.updating}
              wishlistMode={props.wishlistMode}
            />
            {intentLabel && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-tint bg-accent-tint py-1 pl-2.5 pr-1.5 text-[12.5px] font-medium text-accent">
                <SearchIcon size={13} />
                {intentLabel}
                <button
                  type="button"
                  onClick={props.onRemovePriceIntent}
                  aria-label="Remove price from search"
                  className="focus-ring grid h-5 w-5 place-items-center rounded-full text-accent/70 transition-colors hover:bg-white/60 hover:text-accent"
                >
                  <CloseIcon size={13} />
                </button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <Dropdown label="Price" value={props.priceId} options={PRICE_PRESETS} onSelect={props.onPriceChange} />

            <button
              type="button"
              role="switch"
              aria-checked={props.inStockOnly}
              onClick={() => props.onInStockChange(!props.inStockOnly)}
              className="focus-ring inline-flex h-[38px] items-center gap-2.5 rounded-[10px] border border-line-2 bg-surface pl-3 pr-[15px] text-[13.5px] font-medium text-ink transition-colors hover:border-muted-2"
            >
              <span
                className={`relative inline-block h-5 w-[34px] shrink-0 rounded-full transition-colors ${
                  props.inStockOnly ? 'bg-accent' : 'bg-star-empty'
                }`}
              >
                <span
                  className={`absolute top-[2px] h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.22)] transition-transform ${
                    props.inStockOnly ? 'translate-x-[16px]' : 'translate-x-[2px]'
                  }`}
                />
              </span>
              In stock
            </button>

            <Dropdown
              label="Sort"
              value={props.sort}
              options={SORT_OPTIONS}
              onSelect={(id) => props.onSortChange(id as SortMode)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
