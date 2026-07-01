import { memo } from 'react';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types/product';
import { HeartIcon } from './icons';
import { Highlight } from './Highlight';
import { ProductImage } from './ProductImage';
import { StarRating } from './StarRating';

interface ProductCardProps {
  product: Product;
  tokens: string[];
  wished: boolean;
  onToggleWish: (id: number) => void;
}

function ProductCardImpl({ product, tokens, wished, onToggleWish }: ProductCardProps) {
  const outOfStock = !product.inStock;
  const isNew = product.inStock && product.isNew;

  return (
    <article className="group animate-fade-in-up relative cursor-pointer overflow-hidden rounded-card border border-line bg-surface shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-[3px] hover:border-line-2 hover:shadow-card-hover">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-2">
        <ProductImage product={product} />

        {isNew && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-white">
            New
          </span>
        )}

        {outOfStock && (
          <>
            <div className="absolute inset-0 bg-[rgba(250,248,243,0.5)]" />
            <span className="absolute bottom-3 left-3 rounded-full bg-[rgba(40,38,33,0.82)] px-[11px] py-[5px] text-[11.5px] font-medium tracking-[0.01em] text-white">
              Out of stock
            </span>
          </>
        )}

        <button
          type="button"
          onClick={() => onToggleWish(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
          className="focus-ring absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-surface/85 text-ink shadow-sm backdrop-blur transition-colors hover:bg-surface"
        >
          <HeartIcon size={17} filled={wished} className={wished ? 'text-accent' : 'text-muted'} />
        </button>
      </div>

      <div className="px-4 pb-[17px] pt-[15px]">
        <div className="mb-[7px] font-mono text-[10.5px] uppercase tracking-[0.11em] text-muted">{product.brand}</div>
        <h3 className="mb-[13px] min-h-[40px] text-[15.5px] font-semibold leading-[1.3] tracking-[-0.01em] text-ink">
          <Highlight text={product.title} tokens={tokens} />
        </h3>
        <div className="flex items-center justify-between gap-2">
          {product.price != null ? (
            <span className="whitespace-nowrap text-[16px] font-bold tracking-[-0.015em] text-ink">
              {formatPrice(product.price)}
            </span>
          ) : (
            <span className="whitespace-nowrap text-[13px] italic text-muted-2">Price on request</span>
          )}
          <StarRating product={product} />
        </div>
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardImpl);
