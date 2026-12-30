import { useEffect, useState } from "react";

/**
 * Returns a debounced copy of `value` that updates only after `delay` ms
 * have elapsed without `value` changing.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
