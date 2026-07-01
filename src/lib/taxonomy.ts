/**
 * The latent taxonomy hidden in the data.
 *
 * Every title in the catalog follows the pattern `[Style] [Material] [Type]`
 * (e.g. "Brushed Rattan Crate", "Faceted Oak Tumbler"). Material is the way
 * people actually shop for home goods, so we lift it out of the title into a
 * first-class facet. These lists were derived by inspecting all 4,000 items:
 * every single title contains exactly one of the 14 materials below.
 */

/** Materials that appear in product titles, roughly by frequency in the data. */
export const MATERIALS = [
  'linen',
  'brass',
  'marble',
  'walnut',
  'terracotta',
  'wool',
  'bamboo',
  'oak',
  'steel',
  'rattan',
  'glass',
  'velvet',
  'ceramic',
  'leather',
] as const;

/** Leading descriptor words that open a title. */
export const STYLES = [
  'wide',
  'compact',
  'handwoven',
  'low',
  'modern',
  'faceted',
  'minimal',
  'stackable',
  'folding',
  'sculptural',
  'brushed',
  'hand-thrown',
  'matte',
  'vintage',
] as const;

export type Material = (typeof MATERIALS)[number];
export type Style = (typeof STYLES)[number];

const MATERIAL_SET = new Set<string>(MATERIALS);
const STYLE_SET = new Set<string>(STYLES);

export function isMaterial(word: string): word is Material {
  return MATERIAL_SET.has(word);
}

export function isStyle(word: string): word is Style {
  return STYLE_SET.has(word);
}
