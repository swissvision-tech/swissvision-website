"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const cache = new Map<string, unknown>();

/**
 * A value that only exists in the browser (URL, current date, timestamps).
 * Renders `serverValue` during prerender/hydration, then the browser value.
 * The browser value is computed once per key and cached, so it stays stable.
 */
export function useClientValue<T>(key: string, compute: () => T, serverValue: T): T {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      if (!cache.has(key)) cache.set(key, compute());
      return cache.get(key) as T;
    },
    () => serverValue,
  );
}
