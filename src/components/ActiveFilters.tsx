'use client';

import { formatPriceShort } from '@/lib/format';
import { toTitleCase } from '@/lib/normalize';
import type { PriceIntent } from '@/lib/search';
import { CloseIcon, SearchIcon } from './icons';

interface ActiveFiltersProps {
  materials: string[];
  category: string | null;
  priceMin: number | null;
  priceMax: number | null;
  inStockOnly: boolean;
  priceIntent: PriceIntent;
  onRemoveMaterial: (name: string) => void;
  onClearCategory: () => void;
  onClearPrice: () => void;
  onClearInStock: () => void;
  onRemovePriceIntent: () => void;
  onClearAll: () => void;
}

function RemovableChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface py-1 pl-3 pr-1.5 text-[12.5px] font-medium text-ink">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="focus-ring grid h-5 w-5 place-items-center rounded-full text-faint transition-colors hover:bg-surface-2 hover:text-ink"
      >
        <CloseIcon size={13} />
      </button>
    </span>
  );
}

function priceRangeLabel(min: number | null, max: number | null): string | null {
  if (min != null && max != null) return `${formatPriceShort(min)} – ${formatPriceShort(max)}`;
  if (min != null) return `${formatPriceShort(min)}+`;
  if (max != null) return `Up to ${formatPriceShort(max)}`;
  return null;
}

function intentLabel(min: number | null, max: number | null): string | null {
  if (min != null && max != null) return `${formatPriceShort(min)} – ${formatPriceShort(max)}`;
  if (max != null) return `Under ${formatPriceShort(max)}`;
  if (min != null) return `Over ${formatPriceShort(min)}`;
  return null;
}

/** Summarizes every active filter as a removable chip, with a Clear all. */
export function ActiveFilters(props: ActiveFiltersProps) {
  const { materials, category, priceMin, priceMax, inStockOnly, priceIntent } = props;
  const rangeLabel = priceRangeLabel(priceMin, priceMax);
  const parsedPriceLabel = intentLabel(priceIntent.min, priceIntent.max);

  const hasAny =
    materials.length > 0 ||
    category != null ||
    rangeLabel != null ||
    inStockOnly ||
    parsedPriceLabel != null;

  if (!hasAny) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {parsedPriceLabel && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-soft bg-accent-soft py-1 pl-2.5 pr-1.5 text-[12.5px] font-medium text-accent-ink">
          <SearchIcon size={13} />
          {parsedPriceLabel}
          <button
            type="button"
            onClick={props.onRemovePriceIntent}
            aria-label="Remove price from search"
            className="focus-ring grid h-5 w-5 place-items-center rounded-full text-accent-ink/70 transition-colors hover:bg-white/60 hover:text-accent-ink"
          >
            <CloseIcon size={13} />
          </button>
        </span>
      )}

      {category && <RemovableChip label={category} onRemove={props.onClearCategory} />}

      {materials.map((material) => (
        <RemovableChip key={material} label={toTitleCase(material)} onRemove={() => props.onRemoveMaterial(material)} />
      ))}

      {rangeLabel && <RemovableChip label={rangeLabel} onRemove={props.onClearPrice} />}

      {inStockOnly && <RemovableChip label="In stock" onRemove={props.onClearInStock} />}

      <button
        type="button"
        onClick={props.onClearAll}
        className="focus-ring ml-1 rounded-full px-2.5 py-1 text-[12.5px] font-semibold text-accent-ink transition-colors hover:text-accent-hover"
      >
        Clear all
      </button>
    </div>
  );
}
