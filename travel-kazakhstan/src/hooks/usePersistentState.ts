import { useCallback, useState } from 'react';

function read<T>(key: string, fallback: T, guard?: (v: unknown) => v is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (guard && !guard(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

/** useState mirrored into localStorage; safe when storage is unavailable (private mode, blocked). */
export function usePersistentState<T>(key: string, fallback: T, guard?: (v: unknown) => v is T) {
  const [value, setValue] = useState<T>(() => read(key, fallback, guard));
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* storage unavailable — keep in-memory state */
        }
        return resolved;
      });
    },
    [key],
  );
  return [value, set] as const;
}
