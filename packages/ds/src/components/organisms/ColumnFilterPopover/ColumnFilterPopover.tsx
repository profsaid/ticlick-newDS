import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Popover } from '@/components/molecules/Popover';
import { NotesCountFilter, DATE_PRESETS, DATE_MODES } from '@/components/molecules/NotesCountFilter';
import { fcFmtDate } from '@/components/molecules/EditableField';

/** One value of a choice column with how many rows have it (prototype `colFiltPop` counts). */
export interface ColumnFilterOption {
  value: string;
  count: number;
}

/** Text of a date filter value: `today` → "Today", `none` → "No date", `eq:2026-11-28` → "On 28 Nov 2026" (prototype `dqLabel`). */
export const dateFilterLabel = (t: string): string => {
  if (!t) return '';
  if (t === 'none') return 'No date';
  const p = DATE_PRESETS.find((x) => x[0] === t);
  if (p) return p[1];
  const [m, d] = t.split(':');
  return ({ eq: 'On ', lt: 'Before ', gt: 'After ' } as Record<string, string>)[m] + fcFmtDate(d);
};

export interface ColumnFilterPopoverProps {
  /** `choice` = checkbox list of the values in the column (`colFiltPop`) · `date` = date presets, modes and "No date" (`colDatePop`) · `notes` = the same plus Number of notes (`colDatePop` with `nc`). */
  variant?: 'choice' | 'date' | 'notes' | 'statusDate' | 'statusHost';
  /** `statusHost`: the host companies under the statuses, with their row counts, the chosen ones and Clear Selection (both lists). */
  hosts?: ColumnFilterOption[];
  hostsSelected?: string[];
  onHostsSelectedChange?: (values: string[]) => void;
  onClear?: () => void;
  /** `statusDate`: the heading over the status list ("Visa status"). Its rows come from `options`, the chosen ones from `selected`. */
  listLabel?: string;
  /** Column title (aria-label "Filter <title>", search placeholder). */
  title: string;
  /** `choice`: the values with their row counts, in the order shown (most rows first). */
  options?: ColumnFilterOption[];
  /** `choice`: how many rows have no value; adds the "None" row (value `__none`). */
  noneCount?: number;
  /** `choice`: chosen values (`__none` for the None row). */
  selected?: string[];
  /** `choice`: the chosen values changed. */
  onSelectedChange?: (values: string[]) => void;
  /** `date` / `notes`: the date filter value (`''` = none chosen). */
  date?: string;
  /** `date` / `notes`: the date filter changed (`''` = cleared). */
  onDateChange?: (value: string) => void;
  /** `date` / `notes`: how many rows have no date (beside "No date"). */
  noDateCount?: number;
  /** `notes`: the note counts that exist, e.g. `[0, 1, 2, 4]`. */
  noteCounts?: number[];
  /** `notes`: chosen counts (`No notes`, `1 note`…). */
  noteSelected?: string[];
  /** `notes`: the chosen counts changed. */
  onNoteSelectedChange?: (labels: string[]) => void;
  /** The column's funnel button. The popover opens under it and sets its `aria-expanded`. Without it the popover is drawn in the flow (docs). */
  anchor?: HTMLElement | null;
  /** Esc or a press outside. */
  onClose?: () => void;
  /** Starting text of the search box (stories: the "No matches" state). */
  defaultQuery?: string;
}

const CK = 'w-4 h-4 rounded border-grey-300 text-primary-1000 focus:ring-primary-200 shrink-0';

/** Column header filter popover (frozen v1.0.0): a checkbox list with counts, search above 5 values, a None row and Select all / Clear Selection — or date presets (Today … Last 30 days, Exact / Before / After date, No date) — or both for notes columns, with Number of notes. */
export function ColumnFilterPopover({
  variant = 'choice', title, options = [], noneCount = 0, selected = [], onSelectedChange, date: dateProp, onDateChange, noDateCount = 0,
  noteCounts = [], noteSelected, onNoteSelectedChange, anchor, onClose, defaultQuery = '', listLabel, hosts = [], hostsSelected = [], onHostsSelectedChange, onClear,
}: ColumnFilterPopoverProps) {
  const [q, setQ] = useState(defaultQuery);
  const [dateState, setDateState] = useState(dateProp ?? '');
  const [mode, setMode] = useState<string | null>(null);
  const [own, setOwn] = useState<string[]>(selected);
  const [hq, setHq] = useState('');

  if (variant === 'statusHost') {
    /* prototype `colFiltPop` of the Placement status column (29 Dec): the statuses, then the host companies with a search */
    const ck = (v: string, n: number, on: boolean, change: (on: boolean) => void) => (
      <label key={v} className="opt cursor-pointer">
        <input type="checkbox" className="ck" checked={on} onChange={(e) => change(e.target.checked)} />
        <span className="flex-1 text-left truncate">{v}</span><span className="text-[11px] text-grey-500">{n}</span>
      </label>
    );
    const toggled = (list: string[], v: string, on: boolean) => (on ? [...list, v] : list.filter((x) => x !== v));
    const shown = hosts.filter((h) => !hq || h.value.toLowerCase().includes(hq.trim().toLowerCase()));
    return (
      <Popover data-v1="" width={290} className="p-2" aria-label="Filter Placement status" anchor={anchor} onClose={onClose}>
        <div className="flex flex-col">
          <div className="text-xs font-medium text-grey-600 mb-1 px-2.5 pt-1">Placement status</div>
          {options.map((o) => ck(o.value, o.count, selected.includes(o.value), (on) => onSelectedChange?.(toggled(selected, o.value, on))))}
          <div className="border-t border-primary-100 mt-1 pt-2">
            <div className="text-xs font-medium text-grey-600 mb-1 px-2.5">Host company</div>
            <div className="px-2.5 pb-1"><input className="w-full h-9 rounded-lg border border-primary-200 bg-[#FAF9FC] px-2.5 text-[13px]" placeholder="Search companies…" aria-label="Search host companies" value={hq} onChange={(e) => setHq(e.target.value)} /></div>
            <div className="max-h-[200px] overflow-y-auto">
              {shown.length ? shown.map((o) => ck(o.value, o.count, hostsSelected.includes(o.value), (on) => onHostsSelectedChange?.(toggled(hostsSelected, o.value, on)))) : <div className="px-2.5 py-2 text-xs text-grey-500">No companies match</div>}
            </div>
          </div>
          <div className="border-t border-primary-100 mt-1 pt-2 px-2.5 pb-1 flex items-center justify-between gap-2">
            <button type="button" className="text-xs font-medium text-red-600 hover:underline disabled:text-grey-400 disabled:no-underline shrink-0" disabled={!selected.length && !hostsSelected.length} onClick={onClear}>Clear Selection</button>
            <span className="text-[11px] text-grey-500 truncate">{[...selected, ...hostsSelected].join(', ')}</span>
          </div>
        </div>
      </Popover>
    );
  }

  if (variant === 'notes') {
    return (
      <NotesCountFilter
        counts={noteCounts} selected={noteSelected} date={dateProp} noDateCount={noDateCount}
        onSelectedChange={onNoteSelectedChange} onDateChange={onDateChange}
        onClear={() => { onDateChange?.(''); onNoteSelectedChange?.([]); }} anchor={anchor} onClose={onClose}
      />
    );
  }

  if (variant === 'statusDate') {
    const cur = dateProp ?? '';
    const Tk = <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" />;
    /* prototype `colFiltPop` of the Visa status column: a date choice applies and closes, the status ticks apply as they change */
    const apply = (v: string) => { onDateChange?.(v); onClose?.(); };
    const summary = [cur ? dateFilterLabel(cur) : '', selected.join(', ')].filter(Boolean).join(' · ');
    return (
      <Popover data-v1="" width={290} className="p-2" aria-label={`Filter ${title}`} anchor={anchor} onClose={onClose}>
        <div className="flex flex-col">
          {DATE_PRESETS.map(([t, l]) => (
            <button key={t} type="button" className={clsx('opt', cur === t && 'on')} onClick={() => apply(t)}><span className="flex-1 text-left">{l}</span>{cur === t ? Tk : null}</button>
          ))}
          {DATE_MODES.map(([m, l]) => {
            const on = cur.startsWith(`${m}:`);
            const op = on || mode === m;
            return (
              <div key={m}>
                <button type="button" className={clsx('opt', on && 'on')} aria-expanded={op} onClick={() => setMode(mode === m ? null : m)}>
                  <span className="flex-1 text-left">{l}{on ? <> · <span className="text-grey-600">{fcFmtDate(cur.split(':')[1])}</span></> : null}</span>
                  <Icon name="vx:calendar" size={16} />
                </button>
                {op ? <div className="px-2.5 pb-2"><input type="date" className="w-full h-9 rounded-lg border border-primary-200 bg-[var(--c-app-input)] px-2.5 text-[13px]" aria-label={l} defaultValue={on ? cur.split(':')[1] : ''} onChange={(e) => e.target.value && apply(`${m}:${e.target.value}`)} /></div> : null}
              </div>
            );
          })}
          <div className="border-t border-primary-100 mt-1 pt-1">
            <button type="button" className={clsx('opt', cur === 'none' && 'on')} onClick={() => apply('none')}><span className="flex-1 text-left">No date</span><span className="text-[11px] text-grey-500">{noDateCount}</span>{cur === 'none' ? Tk : null}</button>
          </div>
          <div className="border-t border-primary-100 mt-1 pt-2">
            <div className="text-xs font-medium text-grey-600 mb-1 px-2.5">{listLabel}</div>
            <div className="max-h-[220px] overflow-y-auto">
              {options.map((o) => (
                <label key={o.value} className="opt cursor-pointer">
                  <input type="checkbox" className="ck" checked={selected.includes(o.value)} onChange={(e) => onSelectedChange?.(e.target.checked ? [...selected, o.value] : selected.filter((x) => x !== o.value))} />
                  <span className="flex-1 text-left">{o.value}</span><span className="text-[11px] text-grey-500">{o.count}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="border-t border-primary-100 mt-1 pt-2 px-2.5 pb-1 flex items-center justify-between gap-2">
            <button type="button" className="text-xs font-medium text-red-600 hover:underline disabled:text-grey-400 disabled:no-underline shrink-0" disabled={!cur && !selected.length} onClick={() => { onSelectedChange?.([]); apply(''); }}>Clear Selection</button>
            <span className="text-[11px] text-grey-500 truncate">{summary}</span>
          </div>
        </div>
      </Popover>
    );
  }

  if (variant === 'date') {
    const cur = dateProp ?? dateState;
    const Tk = <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" />;
    const pick = (v: string) => { setDateState(v); onDateChange?.(v); };
    return (
      <Popover data-v1="" width={260} className="p-2" aria-label={`Filter ${title}`} anchor={anchor} onClose={onClose}>
        <div className="flex flex-col">
          {DATE_PRESETS.map(([t, l]) => (
            <button key={t} type="button" className={clsx('opt', cur === t && 'on')} onClick={() => pick(cur === t ? '' : t)}>
              <span className="flex-1 text-left">{l}</span>{cur === t ? Tk : null}
            </button>
          ))}
          {DATE_MODES.map(([m, l]) => {
            const on = cur.startsWith(`${m}:`);
            const op = on || mode === m;
            return (
              <div key={m}>
                <button type="button" className={clsx('opt', on && 'on')} aria-expanded={op} onClick={() => setMode(op ? null : m)}>
                  <span className="flex-1 text-left">{l}{on ? <> · <span className="text-grey-600">{fcFmtDate(cur.split(':')[1])}</span></> : null}</span>
                  <Icon name="vx:calendar" size={16} />
                </button>
                {op ? (
                  <div className="px-2.5 pb-2">
                    <input type="date" className="w-full h-9 rounded-lg border border-primary-200 bg-[var(--c-app-input)] px-2.5 text-[13px]" aria-label={l} value={on ? cur.split(':')[1] : ''} onChange={(e) => e.target.value && pick(`${m}:${e.target.value}`)} />
                  </div>
                ) : null}
              </div>
            );
          })}
          <div className="border-t border-primary-100 mt-1 pt-1">
            <button type="button" className={clsx('opt', cur === 'none' && 'on')} onClick={() => pick(cur === 'none' ? '' : 'none')}>
              <span className="flex-1 text-left">No date</span><span className="text-[11px] text-grey-500">{noDateCount}</span>{cur === 'none' ? Tk : null}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 px-1 pt-2 mt-2 border-t border-primary-100">
            <button type="button" className="text-xs font-medium text-red-600 hover:underline disabled:text-grey-400 disabled:no-underline shrink-0" disabled={!cur} onClick={() => pick('')}>Clear Selection</button>
            <span className="text-[11px] text-grey-500 truncate">{cur ? dateFilterLabel(cur) : ''}</span>
          </div>
        </div>
      </Popover>
    );
  }

  const sel = onSelectedChange ? selected : own;
  const set = (v: string[]) => { setOwn(v); onSelectedChange?.(v); };
  const t = q.toLowerCase();
  const list = options.filter((o) => !t || o.value.toLowerCase().includes(t));
  const showQ = options.length + (noneCount ? 1 : 0) > 5;
  const toggle = (v: string, on: boolean) => set(on ? [...sel, v] : sel.filter((x) => x !== v));
  return (
    <Popover data-v1="" width={260} className="p-2" aria-label={`Filter ${title}`} anchor={anchor} onClose={onClose}>
      {showQ ? (
        <div className="px-1 pb-2">
          <div className="h-9 px-2.5 rounded-lg border border-primary-200 bg-app-input flex items-center gap-2 focus-within:border-primary-1000">
            <Icon name="v:search" size={14} color="var(--c-grey-600)" />
            <input className="flex-1 min-w-0 bg-transparent border-0 p-0 text-sm outline-none focus:ring-0" placeholder={`Search ${title.toLowerCase()}…`} aria-label={`Search ${title}`} value={q} onChange={(e) => setQ(e.target.value.toLowerCase())} autoFocus={!!anchor} />
          </div>
        </div>
      ) : null}
      <div className="max-h-[240px] overflow-y-auto">
        {list.length ? list.map((o) => (
          <label key={o.value} className="opt !h-auto !py-1.5 cursor-pointer">
            <input type="checkbox" className={CK} checked={sel.includes(o.value)} onChange={(e) => toggle(o.value, e.target.checked)} />
            <span className="flex-1 min-w-0 break-words">{o.value}</span>
            <span className="text-[11px] text-grey-500 shrink-0">{o.count}</span>
          </label>
        )) : <div className="py-3 text-center text-xs text-grey-500">No matches</div>}
      </div>
      {noneCount ? (
        <div className="border-t border-primary-100 mt-1 pt-1">
          <label className="opt cursor-pointer">
            <input type="checkbox" className={CK} checked={sel.includes('__none')} onChange={(e) => toggle('__none', e.target.checked)} />
            <span className="flex-1">None</span>
            <span className="text-[11px] text-grey-500 shrink-0">{noneCount}</span>
          </label>
        </div>
      ) : null}
      <div className="flex items-center justify-between px-1 pt-2 mt-1 border-t border-primary-100">
        <button type="button" className="text-xs font-medium text-grey-600 hover:text-primary-1000" onClick={() => (sel.length ? set([]) : set(list.map((o) => o.value)))}>{sel.length ? 'Clear Selection' : 'Select all'}</button>
        <span className="text-[11px] text-grey-500">{sel.length ? `${sel.length} selected` : ''}</span>
      </div>
    </Popover>
  );
}
