import { useEffect } from 'react';

/**
 * A page that keeps its tab in its own state can be told to open on another one (Ask Tia: "Reminder scheduled" opens Reminders on *All reminders*,
 * the prototype's `S.np.reminders = "All reminders"`). A feature never imports another feature, so they meet here.
 */
let wanted: { route: string; tab: string } | null = null;
const listeners = new Set<() => void>();

/** Ask the page of `route` to show `tab` (now if it is open, when it opens otherwise). */
export function wantTab(route: string, tab: string) { wanted = { route, tab }; listeners.forEach((l) => l()); }

/** For the page: `apply` is called with the tab someone asked for. */
export function useWantedTab(route: string, apply: (tab: string) => void) {
  useEffect(() => {
    const f = () => { if (wanted?.route === route) { const t = wanted.tab; wanted = null; apply(t); } };
    f();
    listeners.add(f);
    return () => { listeners.delete(f); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
