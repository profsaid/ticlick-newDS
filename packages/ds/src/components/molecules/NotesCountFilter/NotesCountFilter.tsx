import { useState } from 'react';
import { clsx } from 'clsx';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Icon } from '@/components/atoms/Icon';
import { Popover } from '@/components/molecules/Popover';
import { fcFmtDate } from '@/components/molecules/EditableField';

/** `0` → "No notes", `1` → "1 note", `2` → "2 notes" (prototype `ncLab`). */
export const ncLab = (n: number): string => (n ? `${n} note${n === 1 ? '' : 's'}` : 'No notes');

/** Date presets of a date filter (prototype `DQ_PRE`). */
export const DATE_PRESETS: [string, string][] = [['today', 'Today'], ['yest', 'Yesterday'], ['l7', 'Last 7 days'], ['nw', 'Next week'], ['l30', 'Last 30 days']];
/** Date comparison modes (prototype `DQ_MODE`). */
export const DATE_MODES: [string, string][] = [['eq', 'Exact date'], ['lt', 'Before date'], ['gt', 'After date']];

export interface NotesCountFilterProps {
  /** The note counts that exist in the list, e.g. `[0, 1, 2, 4]`. Shown as "No notes", "1 note", "2 notes"… */
  counts: number[];
  /** Picked counts (labels from `ncLab`). */
  selected?: string[];
  /** Selected date filter: a preset key (`today`, `l7`…), `none`, or `eq:2026-11-28` / `lt:…` / `gt:…`. */
  date?: string;
  /** How many rows have no date (shown beside "No date"). */
  noDateCount?: number;
  /** Show the date presets above the counts (the notes column filters by note date and by number of notes). Default true. */
  showDates?: boolean;
  /** Counts changed. */
  onSelectedChange?: (labels: string[]) => void;
  /** A date preset / mode / "No date" was chosen (`''` = cleared). */
  onDateChange?: (date: string) => void;
  /** Clear Selection pressed. */
  onClear?: () => void;
  anchor?: HTMLElement | null;
  onClose?: () => void;
  className?: string;
}

const dateLabel = (t: string): string => {
  if (!t) return '';
  if (t === 'none') return 'No date';
  const p = DATE_PRESETS.find((x) => x[0] === t);
  if (p) return p[1];
  const [m, d] = t.split(':');
  return ({ eq: 'On ', lt: 'Before ', gt: 'After ' } as Record<string, string>)[m] + fcFmtDate(d);
};

/**
 * Notes column filter (prototype `colDatePop` with `ncOpts`, `ncLab`): date presets and modes, "No date", then **Number of notes** as a multi-select
 * of the counts that exist (No notes, 1 note, 2 notes…) — replaces Exactly / At least / At most. Footer: Clear Selection and a summary.
 */
export function NotesCountFilter({ counts, selected: selectedProp, date: dateProp = '', noDateCount = 0, showDates = true, onSelectedChange, onDateChange, onClear, anchor, onClose, className }: NotesCountFilterProps) {
  const [sel, setSel] = useState<string[]>(selectedProp ?? []);
  const [date, setDate] = useState(dateProp);
  const [mode, setMode] = useState<string | null>(null);
  const selected = selectedProp ?? sel;
  const cur = date;
  const Tk = <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" />;
  const pickDate = (d: string) => { setDate(d); onDateChange?.(d); };
  const labels = [...new Set([...counts, ...selected.map((l) => (l === 'No notes' ? 0 : parseInt(l, 10)))])].filter(Number.isFinite).sort((a, b) => a - b).map(ncLab);
  const summary = [cur ? dateLabel(cur) : '', selected.length ? selected.join(', ') : ''].filter(Boolean).join(' · ');
  return (
    <Popover data-v1="" width={showDates ? 280 : 260} className={clsx('p-2', className)} aria-label="Filter Lead Notes" anchor={anchor} onClose={onClose}>
      <div className="flex flex-col">
        {showDates ? (
          <>
            {DATE_PRESETS.map(([t, l]) => (
              <button key={t} type="button" className={clsx('opt', cur === t && 'on')} onClick={() => pickDate(cur === t ? '' : t)}>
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
                      <input type="date" className="w-full h-9 rounded-lg border border-primary-200 bg-[var(--c-app-input)] px-2.5 text-[13px]" aria-label={l} value={on ? cur.split(':')[1] : ''} onChange={(e) => e.target.value && pickDate(`${m}:${e.target.value}`)} />
                    </div>
                  ) : null}
                </div>
              );
            })}
            <div className="border-t border-primary-100 mt-1 pt-1">
              <button type="button" className={clsx('opt', cur === 'none' && 'on')} onClick={() => pickDate(cur === 'none' ? '' : 'none')}>
                <span className="flex-1 text-left">No date</span><span className="text-[11px] text-grey-500">{noDateCount}</span>{cur === 'none' ? Tk : null}
              </button>
            </div>
          </>
        ) : null}
        <div className={clsx(showDates && 'border-t border-primary-100 mt-1 pt-2')}>
          <div className="text-xs font-medium text-grey-600 mb-1 px-2.5">Number of notes</div>
          <div className="max-h-[180px] overflow-y-auto">
            {labels.map((l) => (
              <label key={l} className="opt cursor-pointer">
                <Checkbox checked={selected.includes(l)} onChange={(e) => { const n = e.target.checked ? [...selected, l] : selected.filter((x) => x !== l); setSel(n); onSelectedChange?.(n); }} />
                <span className="flex-1 text-left">{l}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 px-1 pt-2 mt-2 border-t border-primary-100">
          <button className="text-xs font-medium text-red-600 hover:underline disabled:text-grey-400 disabled:no-underline shrink-0" disabled={!cur && !selected.length} onClick={() => { setSel([]); setDate(''); onClear?.(); }}>Clear Selection</button>
          <span className="text-[11px] text-grey-500 truncate">{summary}</span>
        </div>
      </div>
    </Popover>
  );
}
