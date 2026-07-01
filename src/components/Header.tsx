'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { HeartIcon, UserIcon } from './icons';

interface HeaderProps {
  wishlistCount: number;
  wishlistActive: boolean;
  onToggleWishlist: () => void;
}

const NAV = ['Shop', 'Collections', 'Rooms', 'Journal'];

/** Sticky top bar: wordmark, a slim (decorative) nav, an account glyph, and the wishlist. */
export function Header({ wishlistCount, wishlistActive, onToggleWishlist }: HeaderProps) {
  const headerRef = useRef<HTMLElement>(null);

  // Publish the real header height as --header-h so the sticky filter bar pins
  // flush beneath it, regardless of breakpoint or content changes.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const apply = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-[14px]">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-4 py-[15px] sm:px-8">
        <Link href="/" className="focus-ring flex items-center gap-[11px] rounded-lg" aria-label="Home Goods Store, home">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-[15px] font-extrabold text-white">
            H
          </span>
          <span className="text-[17px] font-bold tracking-[-0.015em] text-ink">Home Goods Store</span>
        </Link>

        <nav aria-hidden="true" className="hidden items-center gap-[26px] text-[14.5px] text-muted md:flex">
          <span className="font-medium text-ink">{NAV[0]}</span>
          {NAV.slice(1).map((item) => (
            <span key={item}>{item}</span>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden text-muted sm:inline-flex" aria-hidden="true">
            <UserIcon size={21} />
          </span>
          <button
            type="button"
            onClick={onToggleWishlist}
            aria-pressed={wishlistActive}
            aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
            className={`focus-ring relative grid h-10 w-10 place-items-center rounded-full border transition-colors ${
              wishlistActive
                ? 'border-accent bg-accent-tint text-accent'
                : 'border-line-2 bg-surface text-muted hover:border-muted-2 hover:text-ink'
            }`}
          >
            <HeartIcon size={19} filled={wishlistActive} />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-accent px-1 text-[9.5px] font-bold text-white">
                {wishlistCount > 99 ? '99+' : wishlistCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
