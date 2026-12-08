import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

/** Prototype `fcOut`: a press outside the editor box (and outside its cell) calls `onOutside` (textual editors save, list editors cancel). Armed one tick after mount, like the prototype. */
export function useOutside(box: RefObject<HTMLElement>, anchor: HTMLElement | null | undefined, onOutside: () => void) {
  const cb = useRef(onOutside);
  cb.current = onOutside;
  useEffect(() => {
    const down = (ev: MouseEvent) => {
      const t = ev.target as Node;
      if (box.current?.contains(t) || anchor?.contains(t)) return;
      cb.current();
    };
    const id = window.setTimeout(() => document.addEventListener('mousedown', down, true));
    return () => { window.clearTimeout(id); document.removeEventListener('mousedown', down, true); };
  }, [box, anchor]);
}
