import { memo } from 'react';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types/product';
import { HeartIcon } from './icons';
import { Highlight } from './Highlight';
import { ProductImage } from './ProductImage';
import { RatingInline } from './RatingInline';

const DAY_MS = 86_400_000;
const NEW_WINDOW_DAYS = 90;
const TOP_RATED_MIN_RATING = 4.7;
const TOP_RATED_MIN_REVIEWS = 150;

type Pill = { label: string; className: string } | null;

/** At most one status pill, by priority: sold out → new → top rated. */
function getStatusPill(product: Product): Pill {
  if (!product.inStock) {
    return { label: 'Sold out', className: 'bg-white/95 text-muted ring-1 ring-line' };
  }
  const isNew = product.releasedAtTime > Date.now() - NEW_WINDOW_DAYS * DAY_MS;
  if (isNew) {
    return { label: 'New', className: 'bg-accent text-white' };
  }
  if (product.rating != null && product.rating >= TOP_RATED_MIN_RATING && product.reviews >= TOP_RATED_MIN_REVIEWS) {
    return { label: 'Top rated', className: 'bg-white/95 text-accent-ink ring-1 ring-accent-soft' };
  }
  return null;
}

interface ProductCardProps {
  product: Product;
  tokens: string[];
  wished: boolean;
  onToggleWish: (id: number) => void;
}

function ProductCardImpl({ product, tokens, wished, onToggleWish }: ProductCardProps) {
  const pill = getStatusPill(product);
  const outOfStock = !product.inStock;

  return (
    <article className="group animate-fade-in-up flex flex-col overflow-hidden rounded-card border border-line bg-bg shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-line-strong hover:shadow-lift">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        <div className={outOfStock ? 'h-full w-full opacity-70 grayscale' : 'h-full w-full'}>
          <ProductImage product={product} />
        </div>

        {pill && (
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${pill.className}`}
          >
            {pill.label}
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleWish(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
          className="focus-ring absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink shadow-card backdrop-blur transition-colors hover:bg-white"
        >
          <HeartIcon size={18} filled={wished} className={wished ? 'text-accent' : 'text-muted'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[14.5px] font-semibold leading-snug text-ink">
          <Highlight text={product.title} tokens={tokens} />
        </h3>
        <p className="mt-1 text-[12.5px] text-faint">
          {product.brand}
          {product.category && <span className="px-1.5 opacity-60">·</span>}
          {product.category}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          {product.price != null ? (
            <span className="whitespace-nowrap text-[15px] font-semibold text-ink">{formatPrice(product.price)}</span>
          ) : (
            <span className="whitespace-nowrap text-[13px] italic text-faint">Price on request</span>
          )}
          <RatingInline product={product} />
        </div>
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardImpl);
