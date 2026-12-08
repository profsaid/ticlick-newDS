import type { ReactNode } from 'react';

/** Ask Tia's own line icons (the prototype's `IC` set): 20 px, 1.6 stroke, `currentColor`. */
export type TiaIconName = 'menu' | 'back' | 'plus' | 'close' | 'kb' | 'mic' | 'von' | 'voff' | 'stop' | 'send' | 'x' | 'chev' | 'tick' | 'spark' | 'warn' | 'clip' | 'clock';

const L = { width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', viewBox: '0 0 24 24' } as const;
const LR = { ...L, strokeLinejoin: 'round' } as const;
const S: Record<TiaIconName, ReactNode> = {
  menu: <svg {...L} aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>,
  back: <svg {...LR} aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>,
  plus: <svg {...L} aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>,
  close: <svg {...L} aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" /><path d="m9.5 9.5 5 5M14.5 9.5l-5 5" /></svg>,
  kb: <svg {...LR} aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M8 7h7" /></svg>,
  mic: <svg {...LR} aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>,
  von: <svg {...LR} aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>,
  voff: <svg {...LR} aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="m17 9 5 6M22 9l-5 6" /></svg>,
  stop: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" /></svg>,
  send: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" /></svg>,
  x: <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>,
  chev: <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>,
  tick: <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>,
  spark: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2 6.5L20.5 10 14 12l-2 6.5L10 12 3.5 10 10 8.5Z" /></svg>,
  warn: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={{ flex: 'none', marginTop: 1 }} aria-hidden="true"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>,
  clip: <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m12.2 11.8-2.5 2.5a1.6 1.6 0 0 0 2.3 2.3l3.9-3.9a3.4 3.4 0 0 0-4.8-4.8L7.2 11.8a5.1 5.1 0 0 0 7.2 7.2l2.5-2.5" /></svg>,
  clock: <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M5 2.8V5l1.4 1" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" /></svg>,
};

/** One of Ask Tia's line icons. */
export function TiaIcon({ name }: { name: TiaIconName }) {
  return <>{S[name]}</>;
}
