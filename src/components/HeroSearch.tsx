'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types/product';
import { Highlight } from './Highlight';
import { CloseIcon, SearchIcon } from './icons';

interface HeroSearchProps {
  query: string;
  onQueryChange: (value: string) => void;
  onClear: () => void;
  updating: boolean;
  ready: boolean;

  productSuggestions: Product[];
  tokens: string[];
  categorySuggestions: string[];
  popularSearches: string[];
  browseCategories: string[];

  onSelectProduct: (title: string) => void;
  onSelectCategory: (category: string) => void;
  onSelectPopular: (term: string) => void;
}

/** 40x40 typeahead thumbnail — the real photo, degrading to the weave motif. */
function SuggestionThumb({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  if (!product.image || failed) {
    return <span className="weave-bg-sm h-10 w-10 shrink-0 rounded-[9px]" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={product.image}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 rounded-[9px] object-cover"
    />
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2.5 pb-[7px] pt-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">{children}</div>
  );
}

/** A pill-shaped combobox option (popular search / category). */
function OptionPill({
  id,
  active,
  onSelect,
  onHover,
  children,
}: {
  id: string;
  active: boolean;
  onSelect: () => void;
  onHover: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="option"
      id={id}
      tabIndex={-1}
      aria-selected={active}
      onClick={onSelect}
      onMouseEnter={onHover}
      className={`rounded-full border px-[13px] py-[7px] text-[13px] font-medium transition-colors ${
        active
          ? 'border-accent bg-accent-tint text-accent'
          : 'border-line-2 bg-surface text-ink hover:border-accent hover:bg-accent-tint hover:text-accent'
      }`}
    >
      {children}
    </button>
  );
}

/**
 * The design's hero: an editorial headline over a large search field with a
 * live typeahead. On empty focus it shows popular searches + categories; while
 * typing it shows ranked product matches (thumbnails + highlighted terms) and
 * matching categories — all driven by the same in-memory SearchEngine.
 *
 * Implemented as a proper ARIA combobox: the input keeps focus, suggestions are
 * `role="option"` elements, and Arrow keys move `aria-activedescendant` with
 * Enter to select — so it works for keyboard and screen-reader users, not just
 * mouse/Tab.
 */
export function HeroSearch({
  query,
  onQueryChange,
  onClear,
  updating,
  ready,
  productSuggestions,
  tokens,
  categorySuggestions,
  popularSearches,
  browseCategories,
  onSelectProduct,
  onSelectCategory,
  onSelectPopular,
}: HeroSearchProps) {
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!focused) return;
    function onPointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setFocused(false);
      }
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [focused]);

  const q = query.trim();
  const hasQuery = q.length > 0;
  const showDropdown = focused && ready;
  const showClear = hasQuery && !updating;
  const suggestEmpty = hasQuery && productSuggestions.length === 0 && categorySuggestions.length === 0;

  // The flat list of options in visual order — the single source of truth for
  // both keyboard navigation and the rendered option ids.
  const flatOptions: { onSelect: () => void }[] = hasQuery
    ? [
        ...productSuggestions.map((p) => ({ onSelect: () => selectAnd(() => onSelectProduct(p.title)) })),
        ...categorySuggestions.map((c) => ({ onSelect: () => selectAnd(() => onSelectCategory(c)) })),
      ]
    : [
        ...popularSearches.map((t) => ({ onSelect: () => selectAnd(() => onSelectPopular(t)) })),
        ...browseCategories.map((c) => ({ onSelect: () => selectAnd(() => onSelectCategory(c)) })),
      ];
  const activeIdx = activeIndex >= 0 && activeIndex < flatOptions.length ? activeIndex : -1;
  const optionId = (index: number) => `${listboxId}-opt-${index}`;

  function selectAnd(action: () => void) {
    action();
    setFocused(false);
    setActiveIndex(-1);
  }

  function handleChange(value: string) {
    onQueryChange(value);
    setActiveIndex(-1);
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setFocused(false);
      setActiveIndex(-1);
      return;
    }
    if (!showDropdown || flatOptions.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % flatOptions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? flatOptions.length - 1 : i - 1));
    } else if (event.key === 'Enter' && activeIdx >= 0) {
      event.preventDefault();
      flatOptions[activeIdx].onSelect();
    }
  }

  return (
    <section className="relative">
      <div className="mx-auto max-w-[920px] px-4 pb-8 pt-12 text-center sm:px-8 sm:pt-[74px]">
        <div className="mb-5 font-mono text-[12px] uppercase tracking-[0.2em] text-muted">The curated home catalog</div>
        <h1 className="mx-auto mb-[18px] text-balance text-[34px] font-bold leading-[1.03] tracking-[-0.03em] sm:text-[44px] lg:text-[53px]">
          Find pieces you&rsquo;ll live with for years.
        </h1>
        <p className="mx-auto mb-9 max-w-[540px] text-[16px] leading-[1.5] text-muted sm:text-[18px]">
          Search more than 4,000 curated pieces across furniture, lighting, textiles and everything in between.
        </p>

        <div ref={containerRef} className="relative z-[60] mx-auto max-w-[648px]">
          <div className="relative">
            <span className="pointer-events-none absolute left-[22px] top-1/2 inline-flex -translate-y-1/2 text-muted">
              <SearchIcon size={20} />
            </span>
            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              value={query}
              onChange={(event) => handleChange(event.target.value)}
              onFocus={() => setFocused(true)}
              onKeyDown={onInputKeyDown}
              placeholder="Search sofas, linen bedding, oak shelving…"
              aria-label="Search products"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showDropdown}
              aria-controls={showDropdown ? listboxId : undefined}
              aria-activedescendant={activeIdx >= 0 ? optionId(activeIdx) : undefined}
              autoComplete="off"
              spellCheck={false}
              className="h-[66px] w-full rounded-2xl border border-line-2 bg-surface px-[58px] text-[16px] tracking-[-0.01em] shadow-md outline-none transition-[border-color,box-shadow] placeholder:text-muted-2 focus:border-accent focus:shadow-[0_0_0_4px_var(--color-accent-tint),0_8px_24px_-12px_rgba(40,38,33,0.18)] sm:text-[18px]"
            />
            {updating && (
              <span className="animate-spin-fast absolute right-[22px] top-1/2 h-[19px] w-[19px] -translate-y-1/2 rounded-full border-2 border-accent-tint border-t-accent" />
            )}
            {showClear && (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="focus-ring absolute right-4 top-1/2 grid h-[30px] w-[30px] -translate-y-1/2 place-items-center rounded-full bg-surface-2 text-muted transition-colors hover:bg-line hover:text-ink"
              >
                <CloseIcon size={17} />
              </button>
            )}
          </div>

          {showDropdown && (
            <div
              id={listboxId}
              role="listbox"
              aria-label="Search suggestions"
              className="animate-fade-in absolute left-0 right-0 top-[calc(100%+10px)] z-[70] rounded-2xl border border-line bg-surface p-2.5 text-left shadow-lg"
            >
              {!hasQuery ? (
                <>
                  <Eyebrow>Popular searches</Eyebrow>
                  <div className="flex flex-wrap gap-[7px] px-2 pb-[13px] pt-0.5">
                    {popularSearches.map((term, i) => (
                      <OptionPill
                        key={term}
                        id={optionId(i)}
                        active={activeIdx === i}
                        onSelect={() => selectAnd(() => onSelectPopular(term))}
                        onHover={() => setActiveIndex(i)}
                      >
                        {term}
                      </OptionPill>
                    ))}
                  </div>
                  <div className="border-t border-line">
                    <Eyebrow>Browse categories</Eyebrow>
                  </div>
                  <div className="flex flex-wrap gap-[7px] px-2 pb-1.5 pt-0.5">
                    {browseCategories.map((category, i) => {
                      const index = popularSearches.length + i;
                      return (
                        <OptionPill
                          key={category}
                          id={optionId(index)}
                          active={activeIdx === index}
                          onSelect={() => selectAnd(() => onSelectCategory(category))}
                          onHover={() => setActiveIndex(index)}
                        >
                          {category}
                        </OptionPill>
                      );
                    })}
                  </div>
                </>
              ) : suggestEmpty ? (
                <div className="px-3 py-[18px] text-center text-[14px] text-muted">
                  No quick matches — see full results below.
                </div>
              ) : (
                <>
                  {productSuggestions.length > 0 && (
                    <>
                      <Eyebrow>Products</Eyebrow>
                      {productSuggestions.map((product, i) => (
                        <button
                          key={product.id}
                          type="button"
                          role="option"
                          id={optionId(i)}
                          tabIndex={-1}
                          aria-selected={activeIdx === i}
                          onClick={() => selectAnd(() => onSelectProduct(product.title))}
                          onMouseEnter={() => setActiveIndex(i)}
                          className={`flex w-full items-center gap-3 rounded-[11px] px-2.5 py-[9px] text-left transition-colors ${
                            activeIdx === i ? 'bg-surface-2' : 'hover:bg-surface-2'
                          }`}
                        >
                          <SuggestionThumb product={product} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[14.5px] font-medium text-ink">
                              <Highlight text={product.title} tokens={tokens} />
                            </span>
                            <span className="mt-[3px] block font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                              {product.brand}
                            </span>
                          </span>
                          <span className="shrink-0 text-[13px] font-bold tracking-[-0.01em] text-ink">
                            {product.price != null ? formatPrice(product.price) : '—'}
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                  {categorySuggestions.length > 0 && (
                    <>
                      <div className="mt-1 border-t border-line">
                        <Eyebrow>Categories</Eyebrow>
                      </div>
                      <div className="flex flex-wrap gap-[7px] px-2 pb-1.5 pt-0.5">
                        {categorySuggestions.map((category, i) => {
                          const index = productSuggestions.length + i;
                          return (
                            <OptionPill
                              key={category}
                              id={optionId(index)}
                              active={activeIdx === index}
                              onSelect={() => selectAnd(() => onSelectCategory(category))}
                              onHover={() => setActiveIndex(index)}
                            >
                              <Highlight text={category} tokens={tokens} />
                            </OptionPill>
                          );
                        })}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
