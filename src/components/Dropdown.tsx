'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDownIcon } from './icons';

interface DropdownOption {
  id: string;
  label: string;
}

interface DropdownProps {
  /** Muted prefix shown before the value, e.g. "Price". */
  label: string;
  value: string;
  options: DropdownOption[];
  onSelect: (id: string) => void;
}

/**
 * The design's popover menu (used for Price and Sort), built accessibly on top
 * of a native button + a menu of radio items: opens on click, closes on Escape
 * or outside click, supports arrow-key navigation, and returns focus to the
 * trigger. Chosen over a native <select> to match the design while staying
 * keyboard- and screen-reader-friendly.
 */
export function Dropdown({ label, value, options, onSelect }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const valueLabel = options.find((option) => option.id === value)?.label ?? '';

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // Focus the checked item when the menu opens.
    const items = menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]');
    const checked = menuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]');
    (checked ?? items?.[0])?.focus();
  }, [open]);

  function close(refocus = true) {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }

  function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? []);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        // Close when focus leaves the whole control (e.g. Tab out of the menu),
        // which the mousedown listener can't catch.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className="focus-ring inline-flex h-[38px] items-center gap-1.5 rounded-[10px] border border-line-2 bg-surface px-[13px] text-[13.5px] font-medium text-ink transition-colors hover:border-muted-2"
      >
        <span className="text-muted">{label}:</span> {valueLabel}
        <span className="inline-flex text-muted">
          <ChevronDownIcon size={15} />
        </span>
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKeyDown}
          className="animate-fade-in absolute right-0 top-[calc(100%+8px)] z-50 min-w-[186px] rounded-xl border border-line bg-surface p-1.5 shadow-lg"
        >
          {options.map((option) => {
            const checked = option.id === value;
            return (
              <button
                key={option.id}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                onClick={() => {
                  onSelect(option.id);
                  close();
                }}
                className={`focus-ring block w-full rounded-lg px-3 py-[9px] text-left text-[13.5px] transition-colors ${
                  checked ? 'bg-accent-tint font-semibold text-accent' : 'font-medium text-ink hover:bg-surface-2'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
