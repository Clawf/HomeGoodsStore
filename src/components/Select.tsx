import { ChevronDownIcon } from './icons';

interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
}

/**
 * A native <select> styled to match the pill controls — keeps full keyboard and
 * screen-reader support (and the OS picker on mobile) while looking custom.
 */
export function Select<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="focus-ring h-10 cursor-pointer appearance-none rounded-full border border-line-strong bg-bg pl-4 pr-9 text-[13.5px] font-medium text-ink transition-colors hover:border-faint"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-faint" />
    </div>
  );
}
