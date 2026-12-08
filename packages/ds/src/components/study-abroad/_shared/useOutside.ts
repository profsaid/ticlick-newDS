import { useEffect, type RefObject } from 'react';

/** Calls `cb` when a pointer goes down outside `ref` while `active` (app `useOutside`). */
export function useOutside(ref: RefObject<HTMLElement | null>, cb: () => void, active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) cb(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [ref, cb, active]);
}
