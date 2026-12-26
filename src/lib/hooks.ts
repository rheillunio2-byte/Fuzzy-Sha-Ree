import { useEffect, useState } from 'react';

export const reducedMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
export function usePersisted<T>(key: string, fallback: T, valid: (v: unknown) => boolean) {
  const [value, set] = useState<T>(() => { const v = load<unknown>(key, fallback); return valid(v) ? (v as T) : fallback; });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ } }, [key, value]);
  return [value, set] as const;
}
export const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
