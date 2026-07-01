'use client';

import { formatCount } from '@/lib/format';
import { toTitleCase } from '@/lib/normalize';

interface MaterialRailProps {
  materials: { name: string; count: number }[];
  selected: string[];
  onToggle: (name: string) => void;
}

/**
 * The hero facet. Material is the way people actually shop for home goods, and
 * it's latent in every title ("Brushed **Rattan** Crate"), so we surface it as a
 * prominent, multi-select chip rail rather than burying it in a dropdown.
 */
export function MaterialRail({ materials, selected, onToggle }: MaterialRailProps) {
  if (materials.length === 0) return null;

  return (
    <section aria-label="Shop by material" className="flex flex-col gap-2.5">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Shop by material</h2>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
        {materials.map(({ name, count }) => {
          const isActive = selected.includes(name);
          return (
            <button
              key={name}
              type="button"
              onClick={() => onToggle(name)}
              aria-pressed={isActive}
              className={`focus-ring group flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13.5px] font-medium transition-colors ${
                isActive
                  ? 'border-accent bg-accent text-white'
                  : 'border-line-strong bg-bg text-muted hover:border-faint hover:text-ink'
              }`}
            >
              <span>{toTitleCase(name)}</span>
              <span className={`text-[11.5px] tabular-nums ${isActive ? 'text-white/70' : 'text-faint'}`}>
                {formatCount(count)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
