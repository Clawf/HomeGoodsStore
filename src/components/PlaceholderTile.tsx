import { ProductTypeIcon } from './icons';

/**
 * The designed fallback for missing/broken images — ~9% of the catalog has a
 * null image or a URL on a host that 404s. Instead of a broken-image glyph, we
 * show a calm, on-brand tile: a fine line icon chosen from the product type, and
 * the material (or category) name in small caps. It shares the card's image
 * footprint exactly, so the grid never shifts whether a photo loads or not.
 */
export function PlaceholderTile({ type, label }: { type: string; label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-linear-to-br from-surface to-surface-2 text-accent-ink/70">
      <ProductTypeIcon type={type} />
      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">{label}</span>
    </div>
  );
}
