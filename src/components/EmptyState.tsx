'use client';

import { HeartIcon, SearchIcon } from './icons';

interface EmptyStateProps {
  query: string;
  suggestions: string[];
  onPick: (term: string) => void;
  onReset: () => void;
  wishlistMode: boolean;
  filtersActive: boolean;
}

/** The design's warm dead-end: names the miss, offers popular searches, and a one-tap reset. */
export function EmptyState({ query, suggestions, onPick, onReset, wishlistMode, filtersActive }: EmptyStateProps) {
  const q = query.trim();
  const hasQuery = q.length > 0;

  if (wishlistMode) {
    return (
      <div className="animate-fade-in mx-auto max-w-[530px] px-5 pb-[92px] pt-[66px] text-center">
        <div className="mx-auto mb-[22px] grid h-[58px] w-[58px] place-items-center rounded-2xl border border-line bg-surface text-muted shadow-sm">
          <HeartIcon size={24} />
        </div>
        <h2 className="mb-[11px] text-[24px] font-bold tracking-[-0.02em]">No saved items yet</h2>
        <p className="mx-auto max-w-[420px] text-[15.5px] leading-[1.55] text-muted">
          Tap the heart on any product to keep it here for later.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-[530px] px-5 pb-[92px] pt-[66px] text-center">
      <div className="mx-auto mb-[22px] grid h-[58px] w-[58px] place-items-center rounded-2xl border border-line bg-surface text-muted shadow-sm">
        <SearchIcon size={24} />
      </div>
      <h2 className="mb-[11px] text-[24px] font-bold tracking-[-0.02em]">
        {hasQuery ? (
          <>
            No results for “<span className="text-accent">{q}</span>”
          </>
        ) : (
          'Nothing matches these filters'
        )}
      </h2>
      <p className="mx-auto mb-[26px] max-w-[420px] text-[15.5px] leading-[1.55] text-muted">
        {hasQuery
          ? `We couldn't find a match${filtersActive ? ' with your current filters' : ''}. Try a different term, or one of these popular searches:`
          : 'Try widening your price range or clearing a filter — or explore a popular search:'}
      </p>
      <div className="mb-7 flex flex-wrap justify-center gap-[9px]">
        {suggestions.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => onPick(term)}
            className="focus-ring rounded-full border border-line-2 bg-surface px-[15px] py-[9px] text-[13.5px] font-medium text-ink transition-colors hover:border-accent hover:bg-accent-tint hover:text-accent"
          >
            {term}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onReset}
        className="focus-ring border-b border-transparent px-1 py-2 text-[14px] font-semibold text-accent transition-colors hover:border-accent"
      >
        Clear search &amp; filters
      </button>
    </div>
  );
}
