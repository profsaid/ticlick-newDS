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
  Resume: 'vx:document-text',
  'Screening interview': 'vx:video',
};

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

/** Profile page tab strip (`.ptabs-f`): icon + label, 64 px high, scrolls horizontally without a scrollbar. */
export function ProfileTabs({ tabs, value, onChange, icons, className, ...rest }: ProfileTabsProps) {
  return (
    <div className={clsx('ptabs-f', className)} role="tablist" {...rest}>
      {tabs.map((t) => {
        const on = t === value;
        return (
          <button key={t} type="button" role="tab" data-tico="1" aria-selected={on} className={on ? 'on' : ''} onClick={() => onChange?.(t)}>
            <Icon name={icons?.[t] ?? PROFILE_TAB_ICONS[t] ?? 'v:note'} size={20} />
            <span>{t}</span>
          </button>
        );
      })}
    </div>
  );
}
