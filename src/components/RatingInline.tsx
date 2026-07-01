import { formatCount, formatRating } from '@/lib/format';
import type { Product } from '@/types/product';
import { StarIcon } from './icons';

/**
 * Compact rating. Unrated items (null rating / 0 reviews) never render as
 * "0 stars" — they read "No reviews yet", and by design they sort last in the
 * top-rated order rather than floating to the top.
 */
export function RatingInline({ product }: { product: Pick<Product, 'rating' | 'reviews'> }) {
  if (product.rating == null) {
    return <span className="text-[12.5px] text-faint">No reviews yet</span>;
  }

  return (
    <span className="inline-flex items-center gap-1 text-[12.5px] text-muted">
      <StarIcon size={14} className="text-star" />
      <span className="font-medium text-ink">{formatRating(product.rating)}</span>
      {product.reviews > 0 && <span className="text-faint">({formatCount(product.reviews)})</span>}
    </span>
  );
}
