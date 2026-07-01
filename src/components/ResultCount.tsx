import { formatCount, pluralize } from '@/lib/format';
import type { SpellingCorrection } from '@/lib/search';

interface ResultCountProps {
  resultCount: number;
  catalogTotal: number;
  query: string;
  corrections: SpellingCorrection[];
  updating: boolean;
  wishlistMode: boolean;
}

/** Result count with the design's live "updating" affordance and a typo-correction note. */
export function ResultCount({ resultCount, catalogTotal, query, corrections, updating, wishlistMode }: ResultCountProps) {
  if (updating) {
    return (
      <span className="inline-flex items-center gap-2 text-[14px] text-muted">
        <span className="animate-pulse-dot h-[7px] w-[7px] rounded-full bg-accent" />
        Updating results…
      </span>
    );
  }

  const trimmed = query.trim();

  return (
    <span className="text-[14px] text-muted">
      {wishlistMode ? (
        <>
          <b className="font-bold text-ink">{formatCount(resultCount)}</b> saved {pluralize(resultCount, 'item')}
        </>
      ) : resultCount === catalogTotal ? (
        <>
          <b className="font-bold text-ink">{formatCount(catalogTotal)}</b> {pluralize(catalogTotal, 'result')}
        </>
      ) : (
        <>
          <b className="font-bold text-ink">{formatCount(resultCount)}</b> of {formatCount(catalogTotal)}{' '}
          {pluralize(resultCount, 'result')}
        </>
      )}
      {trimmed && (
        <>
          {' '}
          for “<span className="text-ink">{trimmed}</span>”
        </>
      )}
      {corrections.length > 0 && (
        <span className="text-muted-2"> · showing {corrections.map((c) => c.to).join(', ')}</span>
      )}
    </span>
  );
}
