import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** One tab of the profile tab strip. */
export interface ProfileTab {
  /** Visible label (also the value). */
  label: string;
  /** Icon name drawn at 20 px (prototype `PT_ICO`, e.g. `vx:user-square`). Falls back to `v:note`. */
  icon?: string;
}

/** Icons the prototype maps to each profile tab name (`PT_ICO`). */
export const PROFILE_TAB_ICONS: Record<string, string> = {
  Application: 'vx:user-square',
  'Programs Interested': 'vx:briefcase',
  Appointments: 'vx:calendar',
  Documents: 'vx:document-text',
  Tasks: 'vx:task-square',
  'Notes & Tasks': 'vx:task-square',
  'Activity Logs': 'vx:activity',
  Proposals: 'v:note',
  'Universities Applications': 'vx:building',
  Stages: 'vx:layer',
  Payments: 'vx:money',
  Placements: 'vx:building',
  'Visa Info': 'v:idcard',
  'Flights info': 'vx:airplane',
  'Flight Info': 'vx:airplane',
  'Main Info': 'vx:profile',
  Resume: 'vx:document-text',
  'Screening interview': 'vx:video',
};

/** The participant (Exchange) profile's tabs, in the live system's order (prototype `EX_PTABS`, v1.1.0). */
export const PARTICIPANT_PROFILE_TABS = ['Application', 'Documents', 'Resume', 'Stages', 'Placements', 'Appointments', 'Payments', 'Visa Info', 'Flights info', 'Notes & Tasks', 'Activity Logs', 'Main Info'];

export interface ProfileTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Tab names; the icon comes from `PROFILE_TAB_ICONS` unless `icons` overrides it. */
  tabs: string[];
  /** Active tab name. */
  value?: string;
  /** Called with the tab name. */
  onChange?: (tab: string) => void;
  /** Per-tab icon override. */
  icons?: Record<string, string>;
}

const Arrow = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

/**
 * Profile page tab strip (`.ptabs-f`): icon + label, 64 px high, no scrollbar. When the tabs do not fit, an arrow with a white fade shows at the
 * end that has more tabs (`ptabsFix` / `ptabsUpd`, v1.1.0) and scrolls 280 px; the active tab is kept in view (48 px margin).
 */
export function ProfileTabs({ tabs, value, onChange, icons, className, ...rest }: ProfileTabsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [can, setCan] = useState({ l: false, r: false });
  const upd = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const m = el.scrollWidth - el.clientWidth;
    const l = el.scrollLeft > 4;
    const r = m > 4 && el.scrollLeft < m - 4;
    setCan((c) => (c.l === l && c.r === r ? c : { l, r }));
  }, []);
  const keepInView = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const on = el.querySelector<HTMLElement>('button.on');
    if (on) {
      const left = on.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft;
      const a = left - 48;
      const b = left + on.offsetWidth + 48;
      if (a < el.scrollLeft) el.scrollLeft = a;
      else if (b > el.scrollLeft + el.clientWidth) el.scrollLeft = b - el.clientWidth;
    }
    upd();
  }, [upd]);
  useLayoutEffect(() => { keepInView(); }, [value, tabs, keepInView]);
  /* the web font changes the tab widths once it loads: place the active tab again */
  useEffect(() => { void document.fonts?.ready.then(keepInView); }, [keepInView]);
  useEffect(() => {
    window.addEventListener('resize', upd);
    return () => window.removeEventListener('resize', upd);
  }, [upd]);
  const go = (dx: number) => (e: { stopPropagation: () => void }) => { e.stopPropagation(); ref.current?.scrollBy({ left: dx, behavior: reduced() ? 'auto' : 'smooth' }); };
  return (
    <div ref={ref} className={clsx('ptabs-f', can.l && 'can-l', can.r && 'can-r', className)} role="tablist" onScroll={upd} {...rest}>
      <button type="button" className="pta pta-l" aria-label="Scroll tabs left" tabIndex={-1} onClick={go(-280)}><Arrow d="M15 19.92 8.48 13.4c-.77-.77-.77-2.03 0-2.8L15 4.08" /></button>
      {tabs.map((t) => {
        const on = t === value;
        return (
          <button key={t} type="button" role="tab" data-tico="1" aria-selected={on} className={on ? 'on' : ''} onClick={() => onChange?.(t)}>
            <Icon name={icons?.[t] ?? PROFILE_TAB_ICONS[t] ?? 'v:note'} size={20} />
            <span>{t}</span>
          </button>
        );
      })}
      <button type="button" className="pta pta-r" aria-label="Scroll tabs right" tabIndex={-1} onClick={go(280)}><Arrow d="M8.91 19.92 15.43 13.4c.77-.77.77-2.03 0-2.8L8.91 4.08" /></button>
    </div>
  );
}
