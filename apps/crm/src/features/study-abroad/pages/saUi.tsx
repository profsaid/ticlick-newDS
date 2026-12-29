// Small pieces the screens of the Study Abroad app share (`Crumbs`, `Checkbox`, `Toggle`, `Tabs`, `Alert`, `ListSearch`, `TextField`, `Menu`).
// Their look is `sa-screens.css`, the app's own stylesheet.
import { Fragment, useRef, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import { SaField } from '@/components/study-abroad/_shared/SaField';
import { useOutside } from '@/components/study-abroad/_shared/useOutside';
import '@/components/study-abroad/_shared/sa-screens.css';
import { act } from '../finder/store';

export function Crumbs({ items, right }: { items: { label: string; to?: string }[]; right?: ReactNode }) {
  return (
    <div className="tbar">
      <nav className="crumb" aria-label="Breadcrumb">
        {items.map((it, i) => (
          <Fragment key={i}>
            {i > 0 && <SaIcon name="linear/arrow-right" size={20} color="var(--c-grey-600)" />}
            {i === items.length - 1 ? <b aria-current="page">{it.label}</b> : <a href={'#' + it.to} onClick={(e) => { e.preventDefault(); e.stopPropagation(); act.go(it.to!); }}>{it.label}</a>}
          </Fragment>
        ))}
      </nav>
      {right && <div className="row g12 wrap je">{right}</div>}
    </div>
  );
}

export function Check({ checked, onChange, label, count, indeterminate, ariaLabel }: { checked: boolean; onChange: (on: boolean) => void; label?: ReactNode; count?: number; indeterminate?: boolean; ariaLabel?: string }) {
  return (
    <label className="cb" onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" className="sr" checked={checked} aria-label={ariaLabel} onChange={(e) => onChange(e.target.checked)} ref={(el) => { if (el) el.indeterminate = !!indeterminate && !checked; }} />
      <span className={clsx('ck', (checked || indeterminate) && 'on')}>
        {indeterminate && !checked
          ? <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x=".5" y=".5" width="15" height="15" rx="3.5" fill="currentColor" stroke="currentColor" /><path d="M4.5 8h7" stroke="var(--c-white)" strokeWidth="1.6" strokeLinecap="round" /></svg>
          : <SaIcon name={checked ? 'checkbox-on' : 'checkbox'} size={16} />}
      </span>
      {label}{count != null && <span className="n tnum">{count}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, tone }: { checked: boolean; onChange: (on: boolean) => void; label: string; tone?: string }) {
  return (
    <label className="row g8 togl">
      <input type="checkbox" role="switch" className="sr" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={clsx('tog', tone, checked && 'on')} aria-hidden="true" />{label}
    </label>
  );
}

export interface TabItem { id: string; label: ReactNode; count?: number }
export function Tabs({ tabs, value, onChange, variant = 'line', className, label }: { tabs: TabItem[]; value: string; onChange: (id: string) => void; variant?: 'line' | 'pill'; className?: string; label?: string }) {
  const pill = variant === 'pill';
  return (
    <div className={clsx(pill ? 'pills' : 'ptabs', className)} role="tablist" aria-label={label}>
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button type="button" key={t.id} role="tab" aria-selected={on} tabIndex={on ? 0 : -1} className={clsx(pill ? 'pill' : 'ptab', on && 'on')} onClick={() => onChange(t.id)}>
            {t.label}{t.count != null && <span className="pcount">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Alert({ icon = 'outline/info-circle', tone, className, children }: { icon?: string; tone?: 'error'; className?: string; children: ReactNode }) {
  return (
    <div className={clsx('alert', tone && 'alert-' + tone, className)} role={tone === 'error' ? 'alert' : 'note'}>
      <SaIcon name={icon} size={24} /><div className="f1">{children}</div>
    </div>
  );
}

/** Search + Filter bar that sits inside each list of the setup wizard. */
export function ListSearch({ value, onChange, placeholder, count = 0, children, onReset }: { value?: string; onChange: (v: string) => void; placeholder: string; count?: number; children?: ReactNode; onReset?: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false), open);
  return (
    <div className="sgrp w100 lsearch">
      <label className="si">
        <SaIcon name="Search" size={16} color="var(--c-grey-800)" />
        <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
        {value && <button type="button" className="clr" aria-label="Clear search" onClick={() => onChange('')}><SaIcon name="outline/close-circle" size={18} color="var(--c-grey-600)" /></button>}
      </label>
      {children && (
        <div className="dd" ref={ref}>
          <button type="button" className={clsx('fb', count && 'on')} aria-expanded={open} onClick={() => setOpen(!open)}>
            <SaIcon name="twotone/filter-search" size={24} color="var(--c-grey-800)" />Filter{count > 0 && <span className="badge-n p">{count}</span>}
          </button>
          {open && (
            <div className="menu r fpop" style={{ width: 280 }}>
              <div className="col g12" style={{ padding: 16 }}>
                {children}
                <div className="row jsb"><button type="button" className="link" onClick={onReset}>Reset</button><button type="button" className="btn btn-primary sm" onClick={() => setOpen(false)}>Done</button></div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TextField({ label, value, onChange, placeholder, error, required, maxLength }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; error?: string; required?: boolean; maxLength?: number }) {
  return (
    <SaField label={label} required={required} error={error}>
      <div className="inp"><input aria-label={label} value={value} placeholder={placeholder} maxLength={maxLength} aria-invalid={error ? true : undefined} onChange={(e) => onChange(e.target.value)} /></div>
    </SaField>
  );
}

export interface MenuItem { label: string; icon: string; danger?: boolean; disabled?: boolean; onClick: () => void }
export function Menu({ label, items, width = 220 }: { label: string; items: (MenuItem | null)[]; width?: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false), open);
  return (
    <div className="dd" ref={ref}>
      <button type="button" className="sq40" aria-label={label} aria-expanded={open} aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); setOpen(!open); }}><SaIcon name="linear/more" size={24} /></button>
      {open && (
        <div className="menu r" style={{ minWidth: width }} role="menu">
          {items.map((it, i) => (it ? (
            <button type="button" key={i} role="menuitem" className={clsx('opt', it.danger && 'danger')} disabled={it.disabled} onClick={(e) => { e.stopPropagation(); setOpen(false); it.onClick(); }}>
              <span className="row g8">{it.label}</span><SaIcon name={it.icon} size={20} color={it.danger ? 'var(--c-red-500)' : 'var(--c-primary-1000)'} />
            </button>
          ) : <hr key={i} className="divider" />))}
        </div>
      )}
    </div>
  );
}

export const copyText = (text: string, msg: string) => {
  try { void navigator.clipboard.writeText(text).then(() => act.toast(msg), () => act.toast(text, 'info')); } catch { act.toast(text, 'info'); }
};
