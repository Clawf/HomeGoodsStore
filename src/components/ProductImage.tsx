'use client';

import { useState } from 'react';
import type { Product } from '@/types/product';
import { PlaceholderTile } from './PlaceholderTile';

/**
 * A resilient product image.
 *
 * Deliberately a plain <img>, not next/image: the catalog mixes a working host
 * with a deliberately-broken one, so we want a real `onError` that degrades to a
 * designed tile rather than allowlisting a junk host in the optimizer. Fixed
 * aspect + object-cover keeps wildly varying source ratios (500x320, 300x400, …)
 * looking uniform. If the src is null or fails, we render the placeholder in the
 * same footprint so the grid stays stable.
 */
export function ProductImage({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  const label = product.material ?? product.category ?? 'Home goods';

  if (!product.image || failed) {
    return <PlaceholderTile type={product.type} label={label} />;
  }

  return (
    // Intentional plain <img>, not next/image — see the note above: we need a
    // real onError fallback for the deliberately-broken host, and we don't want
    // to allowlist a junk host in the image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={product.image}
      alt={product.title}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    />
  );
}
