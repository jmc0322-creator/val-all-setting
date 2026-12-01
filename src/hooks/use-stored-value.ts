"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

import { fullKey, STORAGE_EVENT, type StorageKey } from "@/lib/storage";

/**
 * Subscribe a component to a LocalStorage-backed value.
 *
 * `read` is a getter from `@/lib/storage` (e.g. `getChecklist`). The value
 * re-reads when this tab writes through storage.ts, or another tab writes the
 * same key. On the server and during hydration it returns `serverFallback`.
 */
export function useStoredValue<T>(key: StorageKey, read: () => T, serverFallback: T): T {
  // Cache by raw JSON so useSyncExternalStore gets a stable snapshot.
  const cache = useRef<{ raw: string; value: T } | null>(null);
  // Keep the server snapshot referentially stable across renders.
  const fallback = useRef(serverFallback);

  const subscribe = useCallback(
    (onChange: () => void) => {
      const onLocal = (e: Event) => {
        if ((e as CustomEvent<{ key: string }>).detail?.key === key) onChange();
      };
      const onOtherTab = (e: StorageEvent) => {
        if (e.key === fullKey(key)) onChange();
      };
      window.addEventListener(STORAGE_EVENT, onLocal);
      window.addEventListener("storage", onOtherTab);
      return () => {
        window.removeEventListener(STORAGE_EVENT, onLocal);
        window.removeEventListener("storage", onOtherTab);
      };
    },
    [key]
  );

  const getSnapshot = useCallback(() => {
    const value = read();
    const raw = JSON.stringify(value);
    if (cache.current?.raw === raw) return cache.current.value;
    cache.current = { raw, value };
    return value;
  }, [read]);

  return useSyncExternalStore(subscribe, getSnapshot, () => fallback.current);
}
