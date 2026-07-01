import { formatCount, formatRating } from '@/lib/format';
import type { Product } from '@/types/product';
import { StarIcon } from './icons';

/**
 * Compact 5-star rating with fractional fill. Unrated items (null rating /
 * 0 reviews) never render as "0 stars" — they read "No reviews yet", and by
 * design they sort last in the top-rated order.
 */
export function StarRating({ product }: { product: Pick<Product, 'rating' | 'reviews'> }) {
  if (product.rating == null) {
    return <span className="text-[12.5px] italic text-muted-2">No reviews yet</span>;
  }

  const rating = product.rating;
  return (
    <span className="inline-flex items-center gap-[5px]">
      <span className="inline-flex gap-[1.5px]" aria-label={`Rated ${formatRating(rating)} out of 5`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <StarIcon key={i} size={13} fill={rating - i} />
        ))}
      </span>
      <span className="text-[13px] font-semibold text-ink">{formatRating(rating)}</span>
      {product.reviews > 0 && <span className="text-[12.5px] text-muted-2">({formatCount(product.reviews)})</span>}
    </span>
  );
}
