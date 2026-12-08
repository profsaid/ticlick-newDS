import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Popover } from '@/components/molecules/Popover';
import { fcFmtDate } from '@/components/molecules/EditableField';
import { DATES_CLASS } from '@/components/molecules/ProgramDatesCell';
import type { DatesState } from '@/components/molecules/ProgramDatesCell';

/** One line of the history (prototype `dlogOf`). */
export interface DatesLogEntry {
  /** Who did it. */
  who: string;
  /** The actor is an admin: "(Admin)" after the name. */
  adm?: boolean;
  /** What they did, e.g. `set the dates`, `approved the dates`. The first word picks the dot colour. */
  act: string;
  /** Detail line (the dates, or "Reason: …"). */
  det?: string;
  /** Date of the action, `YYYY-MM-DD`. */
  at: string;
}

const DL_DOT: Record<string, string> = { set: 'bg-primary-1000', approved: 'bg-green-500', rejected: 'bg-red-600', edited: 'bg-secondary-1000', added: 'bg-primary-1000' };
const BTN_LINE = 'h-9 px-4 rounded-lg border border-primary-200 text-sm font-medium text-grey-900 hover:bg-primary-50';

/** "01 Jun 2027" → "2027-06-01" (prototype `dtIso`). */
export const dtIso = (v: string): string => {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  const l = new Date(d.getTime() - d.getTimezoneOffset() * 6e4);
  return l.toISOString().slice(0, 10);
};
/** "2027-06-01" → "01 Jun 2027" (prototype `dtFmt`). */
export const dtFmt = (iso: string): string => {
  const d = new Date(`${iso}T00:00`);
  return `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`;
};

export interface DatesLogPopoverProps {
  /** Participant name: "<name>'s Program Start & End Date". */
  name: string;
  /** Start date as shown (`01 Jun 2027`). Empty (or `—`) with no end opens the edit form. */
  start?: string;
  /** End date as shown. */
  end?: string;
  /** Decision on the dates. */
  state?: DatesState;
  /** History, oldest first. */
  log?: DatesLogEntry[];
  /** First screen. Default: `view` when there are dates, `edit` when not. */
  defaultMode?: 'view' | 'edit' | 'reject';
  /** Reject screen: start in the error state ("Write a reason…"). */
  rejectError?: boolean;
  /** Edit screen: start with this error message. */
  editError?: string;
  /** Approve pressed. */
  onApprove?: () => void;
  /** Reject dates pressed with a reason. */
  onReject?: (reason: string) => void;
  /** Save dates pressed: start and end as `YYYY-MM-DD`. */
  onSave?: (start: string, end: string) => void;
  /** Close (x). */
  onClose?: () => void;
  /** Trigger; when given the popover floats under it. */
  anchor?: HTMLElement | null;
  className?: string;
}

const has = (v?: string) => !!v && v !== '—';

/**
 * Program dates popover (prototype `datePop`): the current dates with their state, the history as a timeline (`.dlog`), and
 * Edit dates / Reject / Approve (while waiting). Edit form for when the participant has not entered the dates or the admin changes them; reject form needs a reason.
 */
export function DatesLogPopover({ name, start, end, state = 'Waiting', log = [], defaultMode, rejectError = false, editError = '', onApprove, onReject, onSave, onClose, anchor, className }: DatesLogPopoverProps) {
  const had = has(start) && has(end);
  const [mode, setMode] = useState<'view' | 'edit' | 'reject'>(defaultMode ?? (had ? 'view' : 'edit'));
  const [why, setWhy] = useState('');
  const [err, setErr] = useState(rejectError);
  const [eS, setES] = useState(had ? dtIso(start as string) : '');
  const [eE, setEE] = useState(had ? dtIso(end as string) : '');
  const [eErr, setEErr] = useState(editError);

  const head = (
    <div className="flex items-start justify-between gap-2">
      <div className="text-sm font-semibold text-grey-1000">{name}&apos;s Program Start &amp; End Date</div>
      <button className="iconbtn !w-7 !h-7 !rounded-lg shrink-0" aria-label="Close" onClick={onClose}><Icon name="p:x" size={14} /></button>
    </div>
  );

  let body;
  if (mode === 'edit') {
    const bad = eErr ? 'border-red-600' : 'border-primary-200';
    body = (
      <>
        {head}
        <p className="text-xs text-grey-600 mt-1">{had ? `Change the dates ${name} entered.` : `${name} hasn’t entered the dates yet.`} Dates you set are approved.</p>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-grey-900">Start date<input type="date" className={clsx('h-10 rounded-lg border px-2.5 text-sm font-normal', bad)} value={eS} onChange={(e) => setES(e.target.value)} /></label>
          <label className="flex flex-col gap-1 text-xs font-medium text-grey-900">End date<input type="date" className={clsx('h-10 rounded-lg border px-2.5 text-sm font-normal', bad)} value={eE} onChange={(e) => setEE(e.target.value)} /></label>
        </div>
        {eErr ? <div className="text-xs text-red-600 mt-1.5" role="alert">{eErr}</div> : null}
        <div className="flex justify-end gap-2 mt-3">
          {had ? <button className={BTN_LINE} onClick={() => { setMode('view'); setEErr(''); }}>Back</button> : null}
          <button
            className="h-9 px-4 rounded-lg bg-primary-1000 hover:bg-primary-900 text-white text-sm font-medium"
            onClick={() => {
              const m = !eS || !eE ? 'Pick both dates.' : eE < eS ? 'The end date is before the start date.' : '';
              setEErr(m);
              if (!m) onSave?.(eS, eE);
            }}
          >Save dates</button>
        </div>
      </>
    );
  } else {
    body = (
      <>
        {head}
        <div className="flex items-center justify-between gap-2 mt-2">
          <span className="text-sm font-semibold text-grey-1000 tnum">{start} – {end}</span>
          <span className={clsx('pill !h-6', DATES_CLASS[state])}>{state === 'Waiting' ? 'Waiting approval' : state}</span>
        </div>
        <ol className="dlog mt-3" aria-label="History">
          {log.map((e, i) => (
            <li key={i}>
              <span className={clsx('dl-dot', DL_DOT[e.act.split(' ')[0]] || 'bg-grey-400')} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] text-grey-1000"><b className="font-semibold">{e.who}</b>{e.adm ? <> <span className="text-[11px] text-grey-500">(Admin)</span></> : null} {e.act}</span>
                  <span className="text-[11px] text-grey-500 whitespace-nowrap tnum">{fcFmtDate(e.at)}</span>
                </div>
                {e.det ? <div className="text-xs text-grey-600 mt-0.5">{e.det}</div> : null}
              </div>
            </li>
          ))}
        </ol>
        {mode === 'reject' ? (
          <>
            <label className="flex flex-col gap-1.5 mt-3 text-sm font-medium text-grey-900">Reason for rejection <span className="sr-only">(required)</span>
              <textarea className={clsx('w-full rounded-xl border px-3 py-2 text-sm font-normal focus:border-primary-1000 focus:ring-0', err ? 'border-red-600' : 'border-primary-200')} rows={3} placeholder="Why can’t these dates work?" aria-required="true" aria-invalid={err || undefined} value={why} onChange={(e) => setWhy(e.target.value)} />
            </label>
            {err ? <div className="text-xs text-red-600 mt-1" role="alert">Write a reason to reject the dates.</div> : null}
            <div className="flex justify-end gap-2 mt-3">
              <button className={BTN_LINE} onClick={() => { setMode('view'); setErr(false); }}>Back</button>
              <button className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium" onClick={() => { const w = why.trim(); if (!w) setErr(true); else onReject?.(w); }}>Reject dates</button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-primary-100">
            <button className="h-9 px-3 rounded-lg border border-primary-200 text-sm font-medium text-grey-900 hover:bg-primary-50" onClick={() => { setMode('edit'); setEErr(''); }}>Edit dates</button>
            {state === 'Waiting' ? (
              <>
                <span className="flex-1" />
                <button className="h-9 px-4 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 text-sm font-medium" onClick={() => setMode('reject')}>Reject</button>
                <button className="h-9 px-4 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 text-sm font-medium" onClick={onApprove}>Approve</button>
              </>
            ) : null}
          </div>
        )}
      </>
    );
  }
  return <Popover data-v1="" width={380} className={clsx('p-4', className)} aria-label={`${name}'s program start and end date`} anchor={anchor} onClose={onClose}>{body}</Popover>;
}
