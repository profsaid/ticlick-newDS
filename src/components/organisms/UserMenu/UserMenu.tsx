import type { CSSProperties } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Radio } from '@/components/atoms/Radio';
import { Switch } from '@/components/atoms/Switch';
import { ORG_LOGO } from './orgLogo';

export interface Organization {
  name: string;
  country: string;
}

export interface UserMenuProps {
  /** Organisations the user can switch between. */
  organizations?: Organization[];
  /** Index of the current organisation. */
  current?: number;
  /** Sound effects on. */
  sound?: boolean;
  /** Organisation picked. */
  onOrganization?: (index: number) => void;
  /** "Manage Organization", "My Profile", "Organization Profile" or "Logout" pressed. */
  onAction?: (action: 'Manage Organization' | 'My Profile' | 'Organization Profile' | 'Logout') => void;
  /** Sound effects toggled. */
  onSound?: (on: boolean) => void;
  /** Draw in the page flow (stories) instead of `position: fixed`. Place the fixed panel with `style` (`left`, `top`). */
  inline?: boolean;
  style?: CSSProperties;
  className?: string;
}

const ORGS: Organization[] = [{ name: 'Fawry', country: 'Egypt' }, { name: 'Fawry', country: 'Jordan' }];

const LOGOUT = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8.9 7.56c.31-3.6 2.16-5.07 6.21-5.07h.13c4.47 0 6.26 1.79 6.26 6.26v6.52c0 4.47-1.79 6.26-6.26 6.26h-.13c-4.02 0-5.87-1.45-6.2-4.99M15 12H3.62M5.85 8.65 2.5 12l3.35 3.35" />
  </svg>
);

/** Account menu (`userPop`): organisations, Manage Organization, My Profile, Organization Profile, Sound effects switch, Logout. */
export function UserMenu({ organizations = ORGS, current = 0, sound = true, onOrganization, onAction, onSound, inline, style, className }: UserMenuProps) {
  const link = (act: 'My Profile' | 'Organization Profile' | 'Logout', ico: React.ReactNode, red?: boolean) => (
    <button type="button" key={act} className={clsx('w-full h-11 px-2 rounded-lg flex items-center gap-3 text-[15px] font-medium', red ? 'text-red-500 hover:bg-red-50' : 'text-grey-900 hover:bg-primary-50')} role="menuitem" onClick={() => onAction?.(act)}>
      {ico}{act}
    </button>
  );
  return (
    <div className={clsx('pop2 p-3', className)} style={{ width: 312, ...(inline ? { position: 'static' } : null), ...style }} role="menu" aria-label="Account">
      <div className="flex flex-col gap-2" role="radiogroup" aria-label="Organization">
        {organizations.map((o, i) => (
          <button key={i} type="button" className={clsx('w-full px-3 py-3 rounded-xl border flex items-center gap-3 text-left transition', current === i ? 'bg-primary-50 border-primary-200' : 'border-transparent hover:bg-primary-50/60')} role="radio" aria-checked={current === i} onClick={() => onOrganization?.(i)}>
            <img src={ORG_LOGO} alt="" className="w-11 h-11 rounded-full shrink-0" />
            <span className="flex-1 min-w-0 flex flex-col leading-snug">
              <span className="text-[15px] font-medium text-grey-900 truncate">{o.name}</span>
              <span className="text-sm text-grey-600 truncate">{o.country}</span>
            </span>
            <Radio variant="filled" checked={current === i} />
          </button>
        ))}
      </div>
      <button type="button" className="w-full h-11 mt-3 rounded-xl border border-primary-200 text-[15px] font-medium text-primary-1000 hover:bg-primary-50" onClick={() => onAction?.('Manage Organization')}>Manage Organization</button>
      <div className="h-px bg-primary-200 -mx-3 my-3" />
      {link('My Profile', <Icon name="vx:profile" size={22} />)}
      {link('Organization Profile', <Icon name="vx:building" size={22} />)}
      <button type="button" className="w-full px-3 h-11 rounded-xl flex items-center gap-3 text-[15px] text-grey-900 hover:bg-primary-50" role="switch" aria-checked={sound} onClick={() => onSound?.(!sound)}>
        <span className="sfx-ico inline-flex"><Icon name={sound ? 'vx:volume-high' : 'vx:volume-slash'} size={22} /></span>
        <span className="flex-1 text-left">Sound effects</span>
        <Switch variant="sound" checked={sound} />
      </button>
      {link('Logout', LOGOUT, true)}
    </div>
  );
}
