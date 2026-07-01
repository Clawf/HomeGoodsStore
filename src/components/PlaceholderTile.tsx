import { NoImageIcon } from './icons';

/**
 * The designed fallback for missing/broken images — ~9% of the catalog has a
 * null image or a URL on a host that 404s. Instead of a broken-image glyph, we
 * show the design's calm "No image" tile (a muted block with an image-slash
 * glyph). It shares the card's 4:5 image footprint exactly, so the grid never
 * shifts whether a photo loads or not.
 */
export function PlaceholderTile() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-surface-2 text-muted-2">
      <NoImageIcon size={30} />
      <span className="font-mono text-[10px] uppercase tracking-[0.13em]">No image</span>
    </div>
  );
}
