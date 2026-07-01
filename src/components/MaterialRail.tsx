'use client';

import { formatCount } from '@/lib/format';
import { toTitleCase } from '@/lib/normalize';

interface MaterialRailProps {
  materials: { name: string; count: number }[];
  selected: string[];
  onToggle: (name: string) => void;
}

/**
 * The material facet — the latent taxonomy in the data ("Brushed **Rattan**
 * Crate"). The design doesn't include a material rail, so it's added here in the
 * design's chip language (mono eyebrow, warm pills) as a multi-select rail above
 * the grid, keeping this hard-won facet first-class.
 */
export function MaterialRail({ materials, selected, onToggle }: MaterialRailProps) {
  if (materials.length === 0) return null;

  return (
    <section aria-label="Shop by material" className="flex flex-col gap-3">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Shop by material</h2>
      <div className="rail-scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {materials.map(({ name, count }) => {
          const isActive = selected.includes(name);
          return (
            <button
              key={name}
              type="button"
              onClick={() => onToggle(name)}
              aria-pressed={isActive}
              className={`focus-ring flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13.5px] transition-colors ${
                isActive
                  ? 'border-accent bg-accent font-semibold text-white'
                  : 'border-line-2 bg-surface font-medium text-ink hover:border-muted-2'
              }`}
            >
              <span>{toTitleCase(name)}</span>
              <span className={`font-mono text-[11px] tabular-nums ${isActive ? 'text-white/70' : 'text-muted-2'}`}>
                {formatCount(count)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
