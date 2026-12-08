import { useCallback, useEffect, useState } from 'react';

/** Width of the docked panel: 396 px by default, 340 px at least, 640 px at most, and always 820 px left for the page. */
export const TIA_WIDTH = { def: 396, min: 340, max: 640, minMain: 820 } as const;

const read = (): number => {
  try { const v = Number(localStorage.getItem('tiaW')); return v || TIA_WIDTH.def; } catch { return TIA_WIDTH.def; }
};
const sideW = () => document.getElementById('sidemenu')?.getBoundingClientRect().width || 264;

/** The widest the panel may be right now (window width − side menu − 820 px for the page). */
export const maxTiaWidth = () => Math.max(TIA_WIDTH.min, Math.min(TIA_WIDTH.max, window.innerWidth - sideW() - TIA_WIDTH.minMain));
export const clampTiaWidth = (w: number) => Math.round(Math.max(TIA_WIDTH.min, Math.min(maxTiaWidth(), w)));

/** The panel's width: saved in `localStorage` (`tiaW`, in a try / catch, removed when it is back to 396), clamped to the room there is, re-clamped when the window resizes. */
export function useTiaWidth() {
  const [pref, setPref] = useState<number>(read);
  const [, tick] = useState(0);
  useEffect(() => {
    const on = () => tick((n) => n + 1);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  const set = useCallback((w: number, persist = false) => {
    setPref(w);
    if (persist) { try { if (w === TIA_WIDTH.def) localStorage.removeItem('tiaW'); else localStorage.setItem('tiaW', String(w)); } catch { /* storage blocked: the width is kept for this visit only */ } }
  }, []);
  return { width: clampTiaWidth(pref), pref, max: maxTiaWidth(), set };
}
