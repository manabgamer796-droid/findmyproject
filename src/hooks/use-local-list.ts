import { useSyncExternalStore } from "react";

// A small list of ids kept in this browser (compare tray, recently viewed).
const listeners = new Set<() => void>();
const EMPTY: string[] = [];
const cache = new Map<string, { raw: string | null; value: string[] }>();

function read(key: string): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return cache.get(key)?.value ?? EMPTY;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  let value = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) value = parsed.filter((x): x is string => typeof x === "string");
  } catch {
    value = EMPTY;
  }
  cache.set(key, { raw, value });
  return value;
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useLocalList(key: string, max = 20): [string[], (next: string[]) => void] {
  const value = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const set = (next: string[]) => {
    const trimmed = next.slice(0, max);
    const raw = JSON.stringify(trimmed);
    cache.set(key, { raw, value: trimmed });
    try {
      window.localStorage.setItem(key, raw);
    } catch {
      // Storage is unavailable; the list still works until the page reloads.
    }
    listeners.forEach((l) => l());
  };
  return [value, set];
}

export const COMPARE_KEY = "fmp-compare";
export const RECENT_KEY = "fmp-recent";
export const COMPARE_MAX = 4;
