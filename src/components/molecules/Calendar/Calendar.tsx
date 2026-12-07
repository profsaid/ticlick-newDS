import { useState } from 'react';
import { Icon } from '@/components/atoms/Icon';

export type CalendarMode = 'd' | 'm' | 'y';

export interface CalendarProps {
  /** Selected date, `YYYY-MM-DD`. Empty = none selected. */
  value?: string;
  /** Date-of-birth mode: opens on the years (when nothing is selected, around 18 years ago), future days / months / years are disabled, no "Today" button. */
  age?: boolean;
  /** Small grey line above the calendar (e.g. "Date of birth"). */
  hint?: string;
  /** Which grid shows first: `d` days · `m` months of a year · `y` 12 years. Default `d` (`y` when `age` and no value, as the prototype). */
  mode?: CalendarMode;
  /** A day was clicked, or "Today". Receives `YYYY-MM-DD`. */
  onSelect?: (iso: string) => void;
  /** "Clear Selection" was clicked. */
  onClear?: () => void;
  /** Esc: leave without a change. */
  onCancel?: () => void;
}

const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const iso = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;

/** Date picker of the field editor (`.fc-cal-*`): days with Mo–Su header, click the title for years then months, Today · Clear Selection footer. */
export function Calendar({ value, age, hint, mode: mode0, onSelect, onClear, onCancel }: CalendarProps) {
  const sel = value ? new Date(`${value}T00:00`) : null;
  const [view, setView] = useState(() => {
    const v = new Date(sel || (age ? new Date(new Date().getFullYear() - 18, 0, 1) : new Date()));
    v.setDate(1);
    return v;
  });
  const [mode, setMode] = useState<CalendarMode>(mode0 ?? (age && !sel ? 'y' : 'd'));
  const nowY = new Date().getFullYear();
  const y = view.getFullYear();
  const m = view.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const today = iso(new Date());
  const y0 = y - (((y % 12) + 12) % 12);
  const shift = (n: number) => { const v = new Date(view); v.setMonth(v.getMonth() + n); setView(v); };
  const setY = (yy: number) => { const v = new Date(view); v.setFullYear(yy); setView(v); };
  const setM = (mm: number) => { const v = new Date(view); v.setMonth(mm); setView(v); };

  type Nav = [number, string, string];
  const head = (prev: Nav[], next: Nav[], title: string, lbl: string) => (
    <div className="fc-cal-h">
      <span className="flex">
        {prev.map(([n, l, c]) => (
          <button key={l} type="button" data-n={n} aria-label={l} className={c} onClick={() => shift(n)}>{c === 'font-medium' ? '«' : <Icon name="v:chevD" size={16} />}</button>
        ))}
      </span>
      <button type="button" className="fc-cal-t" data-mode aria-label={lbl} onClick={() => setMode(mode === 'd' ? 'y' : mode === 'm' ? 'y' : 'd')}>
        {title}{mode === 'd' ? <Icon name="v:chevD" size={14} /> : null}
      </button>
      <span className="flex">
        {next.map(([n, l, c]) => (
          <button key={l} type="button" data-n={n} aria-label={l} className={c} onClick={() => shift(n)}>{c === 'font-medium' ? '»' : <Icon name="v:chevD" size={16} />}</button>
        ))}
      </span>
    </div>
  );

  let body;
  if (mode === 'y') {
    body = (
      <>
        {head([[-144, 'Previous 12 years', 'font-medium']], [[144, 'Next 12 years', 'font-medium']], `${y0} – ${y0 + 11}`, 'Years')}
        <div className="fc-cal-yg">
          {Array.from({ length: 12 }, (_, i) => {
            const yy = y0 + i;
            return (
              <button key={yy} type="button" data-y={yy} className={`${sel && sel.getFullYear() === yy ? 'on' : ''} ${yy === nowY ? 'today' : ''}`} disabled={!!age && yy >= nowY} onClick={() => { setY(yy); setMode('m'); }}>{yy}</button>
            );
          })}
        </div>
      </>
    );
  } else if (mode === 'm') {
    body = (
      <>
        {head([[-12, 'Previous year', 'font-medium']], [[12, 'Next year', 'font-medium']], String(y), 'Pick a year')}
        <div className="fc-cal-yg">
          {MN.map((x, i) => (
            <button key={x} type="button" data-m={i} className={sel && sel.getFullYear() === y && sel.getMonth() === i ? 'on' : ''} disabled={!!age && new Date(y, i, 1) > new Date()} onClick={() => { setM(i); setMode('d'); }}>{x}</button>
          ))}
        </div>
      </>
    );
  } else {
    body = (
      <>
        {head([[-12, 'Previous year', 'font-medium'], [-1, 'Previous month', 'rotate-90']], [[1, 'Next month', '-rotate-90'], [12, 'Next year', 'font-medium']], `${view.toLocaleString('en', { month: 'long' })} ${y}`, 'Pick a month and year')}
        <div className="fc-cal-w">{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((x) => <span key={x}>{x}</span>)}</div>
        <div className="fc-cal-g" role="grid">
          {Array.from({ length: first }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const dd = iso(new Date(y, m, i + 1));
            return (
              <button key={dd} type="button" data-d={dd} className={`${sel && iso(sel) === dd ? 'on' : ''} ${dd === today ? 'today' : ''}`} disabled={!!age && dd > today} onClick={() => onSelect?.(dd)}>{i + 1}</button>
            );
          })}
        </div>
      </>
    );
  }
  return (
    <div onKeyDown={(e) => { if (e.key === 'Escape') onCancel?.(); }}>
      {hint ? <div className="text-xs text-grey-600 mb-1">{hint}</div> : null}
      {body}
      <div className="fc-cal-f">
        {age ? <span /> : <button type="button" data-q="today" onClick={() => onSelect?.(iso(new Date()))}>Today</button>}
        <button type="button" data-q="clear" onClick={() => onClear?.()}>Clear Selection</button>
      </div>
    </div>
  );
}
