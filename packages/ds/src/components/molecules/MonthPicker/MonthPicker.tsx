import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const parse = (s?: string) => { const m = /^(\w{3})\w*\s+(\d{4})$/.exec(String(s ?? '').trim()); return m && M.includes(m[1]!) ? { m: M.indexOf(m[1]!), y: +m[2]! } : null; };

export interface MonthPickerProps {
  /** "Oct 2027", or empty. */
  value: string;
  onChange: (v: string) => void;
  /** The current month and year: only later months can be picked. Shown under the field. */
  current?: string;
  /** Error under the field (red border). */
  error?: string;
}

/** Prototype `saMonthPick` (16 Dec): a field that opens a year switcher and a 4 × 3 month grid under it. */
export function MonthPicker({ value, onChange, current, error }: MonthPickerProps) {
  const c = parse(current), now = new Date();
  const min = c ? (c.m === 11 ? { m: 0, y: c.y + 1 } : { m: c.m + 1, y: c.y }) : { m: now.getMonth(), y: now.getFullYear() };
  const [open, setOpen] = useState(false);
  const [y, setY] = useState(min.y);
  return (
    <div>
      <button type="button" className={clsx('inp w-full h-11 px-3 rounded-xl border bg-white text-left text-sm font-normal inline-flex items-center gap-2', error ? 'border-red-500' : 'border-primary-200')} aria-expanded={open} onClick={(e) => { e.preventDefault(); setOpen(!open); }}>
        <span className={clsx('flex-1', value ? 'text-grey-1000' : 'text-grey-500')}>{value || 'Select month and year'}</span>
        <span className="inline-flex text-grey-500"><Icon name="v:calendar" size={18} /></span>
      </button>
      {error ? <span className="block mt-1 text-xs font-normal text-red-600" role="alert">{error}</span> : null}
      {open ? (
        <div className="mt-2 rounded-xl border border-primary-200 bg-white p-3 shadow-sm font-normal">
          <div className="flex items-center justify-between mb-2">
            <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" disabled={y - 1 < min.y} aria-label="Previous year" onClick={(e) => { e.preventDefault(); setY(y - 1); }}><Icon name="v:chevL" size={16} /></button>
            <span className="text-sm font-semibold text-grey-1000 tnum">{y}</span>
            <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-label="Next year" onClick={(e) => { e.preventDefault(); setY(y + 1); }}><Icon name="v:chevR" size={16} /></button>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {M.map((m, i) => {
              const off = y < min.y || (y === min.y && i < min.m), on = value === `${m} ${y}`;
              return <button key={m} type="button" disabled={off} className={clsx('h-9 rounded-lg text-sm', on ? 'bg-primary-1000 text-white font-medium' : off ? 'text-grey-400 cursor-not-allowed' : 'text-grey-900 hover:bg-primary-100')} onClick={(e) => { e.preventDefault(); onChange(`${m} ${y}`); setOpen(false); }}>{m}</button>;
            })}
          </div>
        </div>
      ) : null}
      {current ? <div className="mt-1 text-xs font-normal text-grey-600">Current intake: {current}</div> : null}
    </div>
  );
}
