'use client';

import Link from 'next/link';
import { CategoryNav } from './CategoryNav';
import { HeartIcon } from './icons';
import { SearchBar } from './SearchBar';

interface HeaderProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSearchClear: () => void;
  categories: string[];
  activeCategory: string | null;
  onCategoryChange: (category: string | null) => void;
  wishlistCount: number;
  wishlistActive: boolean;
  onToggleWishlist: () => void;
}

/** Sticky, search-first header: wordmark, the search field, wishlist, then a slim category bar. */
export function Header({
  searchValue,
  onSearchChange,
  onSearchClear,
  categories,
  activeCategory,
  onCategoryChange,
  wishlistCount,
  wishlistActive,
  onToggleWishlist,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex items-center gap-3 py-3.5 sm:gap-6">
          <Link href="/" className="focus-ring flex shrink-0 items-center gap-2 rounded-lg" aria-label="Maison home">
            <span className="h-3 w-3 rotate-45 rounded-[3px] bg-accent" />
            <span className="text-[19px] font-extrabold tracking-tight text-ink">Maison</span>
          </Link>

          <div className="mx-auto w-full max-w-2xl">
            <SearchBar value={searchValue} onChange={onSearchChange} onClear={onSearchClear} />
          </div>

          <button
            type="button"
            onClick={onToggleWishlist}
            aria-pressed={wishlistActive}
            aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
            className={`focus-ring relative grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors ${
              wishlistActive
                ? 'border-accent bg-accent-soft text-accent-ink'
                : 'border-line-strong bg-bg text-muted hover:border-faint hover:text-ink'
            }`}
          >
            <HeartIcon size={20} filled={wishlistActive} />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10.5px] font-bold text-white">
                {wishlistCount > 99 ? '99+' : wishlistCount}
              </span>
            )}
          </button>
        </div>

        <div className="pb-3">
          <CategoryNav categories={categories} active={activeCategory} onChange={onCategoryChange} />
        </div>
      </div>
    </header>
  );
}
