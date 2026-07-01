'use client';

interface CategoryChipsProps {
  categories: string[];
  active: string | null;
  onChange: (category: string | null) => void;
}

/** The design's horizontal category chip row — "All" plus each category, single-select. */
export function CategoryChips({ categories, active, onChange }: CategoryChipsProps) {
  const options: { label: string; value: string | null }[] = [
    { label: 'All', value: null },
    ...categories.map((category) => ({ label: category, value: category })),
  ];

  return (
    <div className="rail-scroll flex gap-2 overflow-x-auto py-3.5" role="group" aria-label="Categories">
      {options.map((option) => {
        const isActive = option.value === active;
        return (
          <button
            key={option.label}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isActive}
            className={`focus-ring shrink-0 whitespace-nowrap rounded-full border px-[15px] py-2 text-[13.5px] transition-colors ${
              isActive
                ? 'border-accent bg-accent font-semibold text-white'
                : 'border-line-2 bg-surface font-medium text-ink hover:border-muted-2'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
