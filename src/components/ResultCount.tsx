import { formatCount, pluralize } from '@/lib/format';
import type { SpellingCorrection } from '@/lib/search';

interface ResultCountProps {
  total: number;
  catalogTotal: number;
  corrections: SpellingCorrection[];
  wishlistMode: boolean;
}

/** "Showing 128 of 4,000 items", plus a note when a typo was auto-corrected. */
export function ResultCount({ total, catalogTotal, corrections, wishlistMode }: ResultCountProps) {
  const primary = wishlistMode
    ? `${formatCount(total)} saved ${pluralize(total, 'item')}`
    : total === catalogTotal
      ? `Showing all ${formatCount(catalogTotal)} ${pluralize(catalogTotal, 'item')}`
      : `Showing ${formatCount(total)} of ${formatCount(catalogTotal)} ${pluralize(catalogTotal, 'item')}`;

  return (
    <div className="text-[14px] text-muted">
      <span className="font-medium text-ink">{primary}</span>
      {corrections.length > 0 && (
        <span className="ml-2 text-[13px] text-faint">
          Showing results for{' '}
          <span className="font-medium text-accent-ink">{corrections.map((c) => c.to).join(', ')}</span>
        </span>
      )}
    </div>
  );
}
