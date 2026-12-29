import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { SaField } from '../_shared/SaField';
import { SaIcon } from '../_shared/SaIcon';
import { useOutside } from '../_shared/useOutside';
import { TODAY, d, fmtDate } from '../_shared/saData';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export interface SaDatePickerProps { label: string; /** ISO date or ''. */ value: string; onChange: (iso: string) => void; error?: string }

/** Month grid, then day grid (`DatePicker`). */
export function SaDatePicker({ label, value, onChange, error }: SaDatePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false), open);
  const base = value ? d(value) : TODAY;
  const [y, setY] = useState(base.getFullYear());
  const [m, setM] = useState<number | null>(null);
  useEffect(() => { if (open) { setY(base.getFullYear()); setM(null); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const iso = (dd: number) => `${y}-${String((m ?? 0) + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
  const step = (by: 1 | -1) => {
    if (m === null) { setY(y + by); return; }
    const n = m + by;
    if (n < 0) { setM(11); setY(y - 1); } else if (n > 11) { setM(0); setY(y + 1); } else setM(n);
  };
  const lead = m === null ? 0 : (new Date(y, m, 1).getDay() + 6) % 7;
  const days = m === null ? 0 : new Date(y, m + 1, 0).getDate();
  return (
    <SaField label={label} error={error}>
      <div className="dd" ref={ref}>
        <div className={clsx('inp', error && 'err')} role="button" tabIndex={0} aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen((o) => !o); } }}>
          <SaIcon name="calendar-month" size={20} color="var(--c-grey-500)" />
          <span className={clsx('v f1', value && 'set')}>{value ? fmtDate(value) : 'Select date'}</span>
        </div>
        {open && (
          <div className="menu dp" role="dialog" aria-label="Choose date">
            <div className="row jsb dph">
              <button type="button" aria-label="Previous" onClick={() => step(-1)}><SaIcon name="outline/arrow-left" size={20} /></button>
              <button type="button" className="dpt" onClick={() => setM(null)}>{m === null ? y : `${LONG[m]} ${y}`}</button>
              <button type="button" aria-label="Next" onClick={() => step(1)}><SaIcon name="outline/arrow-right" size={20} /></button>
            </div>
            {m === null ? (
              <div className="dpg m">{MONTHS.map((mm, i) => <button type="button" key={mm} className={clsx('dpc', !!value && base.getFullYear() === y && base.getMonth() === i && 'on')} onClick={() => setM(i)}>{mm}</button>)}</div>
            ) : (
              <div>
                <div className="dpw">{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((x) => <span key={x}>{x}</span>)}</div>
                <div className="dpg d">
                  {Array.from({ length: lead }, (_, i) => <span key={'b' + i} />)}
                  {Array.from({ length: days }, (_, i) => <button type="button" key={i} className={clsx('dpc', value === iso(i + 1) && 'on')} onClick={() => { onChange(iso(i + 1)); setOpen(false); }}>{i + 1}</button>)}
                </div>
              </div>
            )}
            <button type="button" className="opt clear" onClick={() => { onChange(''); setOpen(false); }}>Clear Selection</button>
          </div>
        )}
      </div>
    </SaField>
  );
}
