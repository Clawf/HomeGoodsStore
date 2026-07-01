'use client';

import { SearchIcon, SparkleIcon } from './icons';

interface EmptyStateProps {
  query: string;
  suggestions: string[];
  onPick: (term: string) => void;
  wishlistMode: boolean;
}

/** A warm, useful dead-end: says what happened, then offers a way forward. */
export function EmptyState({ query, suggestions, onPick, wishlistMode }: EmptyStateProps) {
  if (wishlistMode) {
    return (
      <div className="animate-fade-in flex flex-col items-center px-6 py-20 text-center">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-surface-2 text-faint">
          <SparkleIcon size={26} />
        </div>
        <h2 className="mt-5 text-xl font-semibold text-ink">No saved items yet</h2>
        <p className="mt-2 max-w-sm text-[14.5px] text-muted">
          Tap the heart on any product to keep it here for later.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in flex flex-col items-center px-6 py-20 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-surface-2 text-faint">
        <SearchIcon size={26} />
      </div>
      <h2 className="mt-5 text-xl font-semibold text-ink">
        {query.trim() ? `No results for "${query.trim()}"` : 'Nothing matched those filters'}
      </h2>
      <p className="mt-2 max-w-sm text-[14.5px] text-muted">
        Try a broader term or a different spelling — or start from one of these.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {suggestions.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => onPick(term)}
            className="focus-ring rounded-full border border-line-strong bg-bg px-4 py-2 text-[13.5px] font-medium text-muted transition-colors hover:border-accent hover:text-accent-ink"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
