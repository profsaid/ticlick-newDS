import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * Prototype 15 Dec 12:46 (Saeed): any popup closes every open drawer — the side profile and drawer forms. Cancel / ✕ / Esc of the popup reopens them
 * as they were (a drawer form keeps what was typed); a popup that was saved does not reopen them (Claude's reading, kept in the prototype).
 * `Modal` reports here; `SideProfile` and `Drawer` read it. A drawer stays mounted while hidden, so its state is kept.
 */
let open = 0;
let saved = false;
let closedSaved = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const snap = () => open > 0;
const snapSaved = () => closedSaved;
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** A popup opened (not a drawer, not drawn in the page). Returns the call that reports its close. */
export function popupOpened(): (wasSaved: boolean) => void {
  open += 1;
  if (open === 1) saved = false;
  emit();
  let done = false;
  return (wasSaved) => {
    if (done) return;
    done = true;
    saved = saved || wasSaved;
    open = Math.max(0, open - 1);
    if (!open && saved) closedSaved += 1;
    emit();
  };
}

/**
 * For a drawer: `hidden` while a popup is open. When the popup closes after a save, `onSavedClose` runs once (the drawer stays closed);
 * after Cancel it shows again as it was.
 */
export function usePopupGate(onSavedClose?: () => void, enabled = true): boolean {
  const hidden = useSyncExternalStore(subscribe, snap, snap);
  const n = useSyncExternalStore(subscribe, snapSaved, snapSaved);
  const was = useRef(false);
  const seen = useRef(n);
  useEffect(() => {
    if (!enabled) { seen.current = n; return; }
    if (hidden) { was.current = true; return; }
    if (was.current) {
      was.current = false;
      if (n !== seen.current) onSavedClose?.();
    }
    seen.current = n;
  }, [hidden, n, enabled]); // eslint-disable-line react-hooks/exhaustive-deps
  return enabled && hidden;
}
