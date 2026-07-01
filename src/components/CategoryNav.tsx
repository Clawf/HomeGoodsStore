'use client';

interface CategoryNavProps {
  categories: string[];
  active: string | null;
  onChange: (category: string | null) => void;
}

/** Slim horizontal category bar — "All" plus the 10 categories, single-select. */
export function CategoryNav({ categories, active, onChange }: CategoryNavProps) {
  const options: { label: string; value: string | null }[] = [
    { label: 'All', value: null },
    ...categories.map((category) => ({ label: category, value: category })),
  ];

  return (
    <nav aria-label="Categories" className="-mx-1 flex gap-1 overflow-x-auto px-1 no-scrollbar">
      {options.map((option) => {
        const isActive = option.value === active;
        return (
          <button
            key={option.label}
            type="button"
            onClick={() => onChange(option.value)}
            aria-current={isActive ? 'true' : undefined}
            className={`focus-ring whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
              isActive ? 'bg-ink text-white' : 'text-muted hover:bg-surface-2 hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </nav>
  );
}
