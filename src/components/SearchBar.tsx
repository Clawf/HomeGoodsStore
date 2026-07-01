'use client';

import { useRef } from 'react';
import { CloseIcon, SearchIcon } from './icons';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

/** The centerpiece: a large rounded, live search field with a clear button. */
export function SearchBar({ value, onChange, onClear }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative w-full">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint">
        <SearchIcon size={20} />
      </span>
      <input
        ref={inputRef}
        type="text"
        inputMode="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={'Try "rattan tray", "oak under $300", or "matte brass lamp"'}
        aria-label="Search products"
        autoComplete="off"
        spellCheck={false}
        className="focus-ring h-12 w-full rounded-full border border-line-strong bg-bg pl-11 pr-11 text-[15px] text-ink outline-none transition-colors placeholder:text-faint hover:border-faint focus:border-accent"
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => {
            onClear();
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="focus-ring absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-faint transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <CloseIcon size={18} />
        </button>
      )}
    </div>
  );
}
