import { useEffect, useState, useSyncExternalStore } from 'react';

const motionQuery = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
/** Current value, for event handlers and animation frames. Kept up to date. */
export let reducedMotion = !!motionQuery?.matches;
motionQuery?.addEventListener('change', (e) => { reducedMotion = e.matches; });
/** For rendering: re-renders when the system setting changes. */
export const useReducedMotion = () => useSyncExternalStore(
  (cb) => { motionQuery?.addEventListener('change', cb); return () => motionQuery?.removeEventListener('change', cb); },
  () => !!motionQuery?.matches,
);

/** Which section is in the middle of the screen. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -54% 0px' });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return active;
}

export function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
export function usePersisted<T>(key: string, fallback: T, valid: (v: unknown) => boolean) {
  const [value, set] = useState<T>(() => { const v = load<unknown>(key, fallback); return valid(v) ? (v as T) : fallback; });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ } }, [key, value]);
  return [value, set] as const;
}
export const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
