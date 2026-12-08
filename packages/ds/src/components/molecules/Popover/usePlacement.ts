import { useEffect, useLayoutEffect } from 'react';
import type { RefObject } from 'react';

/** Marks the trigger `aria-expanded` while an anchored overlay is open (prototype `closePop()` resets it). */
export function useExpanded(anchor: HTMLElement | null | undefined, open: boolean) {
  useEffect(() => {
    if (!anchor || !open) return undefined;
    anchor.setAttribute('aria-expanded', 'true');
    return () => anchor.setAttribute('aria-expanded', 'false');
  }, [anchor, open]);
}

/** Closes on Esc, and on a press outside the overlay and its trigger (the prototype closes every popover on any outside click). */
export function useDismiss(ref: RefObject<HTMLElement>, anchor: HTMLElement | null | undefined, open: boolean, onClose?: () => void) {
  useEffect(() => {
    if (!open || !anchor || !onClose) return undefined;
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchor.contains(t)) return;
      onClose();
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [ref, anchor, open, onClose]);
}

/** Runs `place` after layout so the overlay can be measured (`offsetWidth` / `offsetHeight`) — same order as the prototype (append, measure, set left / top). */
export function usePlacement(ref: RefObject<HTMLElement>, anchor: HTMLElement | null | undefined, open: boolean, place: (el: HTMLElement, r: DOMRect) => { left: number; top: number }, deps: unknown[] = []) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !anchor || !open) return;
    const { left, top } = place(el, anchor.getBoundingClientRect());
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor, open, ...deps]);
}
