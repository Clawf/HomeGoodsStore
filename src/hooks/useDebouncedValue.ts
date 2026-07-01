import { useEffect, useState } from 'react';

/**
 * Returns a debounced copy of `value` that only updates after `delay` ms of
 * quiet. Used to keep search responsive-feeling while avoiding a full re-search
 * on every keystroke. ~150ms is the sweet spot: fast enough to feel live, slow
 * enough to skip the intermediate keystrokes of a fast typist.
 */
export function useDebouncedValue<T>(value: T, delay = 150): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
