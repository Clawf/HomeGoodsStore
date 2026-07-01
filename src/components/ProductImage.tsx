'use client';

import { useState } from 'react';
import type { Product } from '@/types/product';
import { PlaceholderTile } from './PlaceholderTile';

/**
 * A resilient product image.
 *
 * Deliberately a plain <img>, not next/image: the catalog mixes a working host
 * with a deliberately-broken one, so we want a real `onError` that degrades to
 * the designed "No image" tile rather than allowlisting a junk host in the
 * optimizer. Fixed 4:5 aspect + object-cover keeps wildly varying source ratios
 * (500x320, 300x400, …) looking uniform; the placeholder shares that footprint
 * so the grid stays stable.
 */
export function ProductImage({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);

  if (!product.image || failed) {
    return <PlaceholderTile />;
  }

  return (
    // Intentional plain <img>, not next/image — see the note above.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={product.image}
      alt={product.title}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-[450ms] ease-out group-hover:scale-[1.045]"
    />
  );
}
