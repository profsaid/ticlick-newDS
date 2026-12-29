import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { fcFmtDate } from '@/components/molecules/EditableField';
import { NoteRoleBadge } from '@/components/molecules/NoteRoleBadge';

/** The appointment of a screening interview (prototype `r.si`). */
export interface ScreeningInterview {
  /** Online or Onsite. */
  type: 'Online' | 'Onsite';
  /** Title; shown above the rows only when it is not "Screening interview". */
  title?: string;
  /** Time `HH:mm` (24 h), shown with the time zone. */
  time?: string;
  /** Time zone, e.g. `Africa/Cairo (GMT+2)`; the first word is shown. */
  tz?: string;
  /** Online: platform shown in the type pill (Google Meet, Zoom). */
  platform?: string;
  /** Online: meeting link ("Open"). */
  link?: string;
  /** Onsite: country. */
  country?: string;
  /** Onsite: city. */
  city?: string;
  /** Onsite: map link ("Open map"). */
  loc?: string;
  /** Interviewer name. */
  who?: string;
}

/** A note of the interview (shared notes component, own list). */
export interface InterviewNote {
  /** Author. */
  by: string;
  /** Text (cut at 2 lines). */
  t: string;
  /** Written by the record's partner. */
  role?: 'partner' | 'admin';
  /** System note: no role badge. */
  sys?: boolean;
  /** Date as shown, e.g. `26 Nov 2026`. */
  at: string;
}

export interface ScreeningInterviewCardProps {
  /** Date of the interview, `YYYY-MM-DD`. Empty = nothing scheduled. */
  date?: string;
  /** The appointment. Without it a scheduled date shows alone. */
  interview?: ScreeningInterview;
  /** Interview notes; two show, the rest behind "All notes". */
  notes?: InterviewNote[];
  /** "Reschedule" / "+ Schedule interview" pressed. */
  onSchedule?: () => void;
  /** "All notes" / "+ Add note" pressed. */
  onNotes?: () => void;
  className?: string;
}

/** Time `13:00` → `1:00 PM` (prototype `t12`). */
export const t12 = (t?: string): string => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${(h % 12) || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-3 text-sm py-1"><span className="text-grey-600 shrink-0">{label}</span><span className="text-grey-1000 font-medium text-right truncate min-w-0">{children}</span></div>
);
const Pill = ({ children, tone = 'bg-primary-100 text-primary-1000' }: { children: ReactNode; tone?: string }) => <span className={clsx('pill !h-6', tone)}>{children}</span>;

/**
 * Screening interview card of the lead side profile (prototype `siCard`): the date, time and zone, type (Online with platform / Onsite),
 * meeting link or place and map, interviewer, a Reschedule button, then the interview notes. Empty: "No screening interview scheduled" and "+ Schedule interview".
 */
export function ScreeningInterviewCard({ date, interview, notes = [], onSchedule, onNotes, className }: ScreeningInterviewCardProps) {
  const si = interview;
  const has = !!(si || date);
  const head = has ? (
    <div className="flex flex-col gap-0.5">
      {si?.title && si.title !== 'Screening interview' ? <div className="text-sm font-medium text-grey-1000">{si.title}</div> : null}
      <Row label="Date">{fcFmtDate(date ?? '') || '—'}</Row>
      {si ? (
        <>
          <Row label="Time">{`${si.time || '—'} · ${(si.tz || '').split(' ')[0]}`}</Row>
          <Row label="Type">{si.type === 'Online' ? <Pill tone="bg-blue-100 text-blue-700">{si.platform || 'Online'}</Pill> : <Pill tone="bg-secondary-100 text-secondary-1100">Onsite</Pill>}</Row>
          {si.type === 'Online' && si.link ? <Row label="Meeting link"><a className="text-primary-1000 hover:underline" href={si.link} target="_blank" rel="noopener noreferrer">Open</a></Row> : null}
          {si.type === 'Onsite' && (si.city || si.country) ? <Row label="Place">{[si.city, si.country].filter(Boolean).join(', ')}</Row> : null}
          {si.type === 'Onsite' && si.loc ? <Row label="Location"><a className="text-primary-1000 hover:underline" href={si.loc} target="_blank" rel="noopener noreferrer">Open map</a></Row> : null}
          {si.type === 'Online' && !si.link ? <Row label="Meeting link"><span className="text-grey-500">Link not added yet</span></Row> : null}
          {si.type === 'Onsite' && !si.city && !si.country ? <Row label="Place"><span className="text-grey-500">Location not added yet</span></Row> : null}
          {si.who ? <Row label="Interviewer">{si.who}</Row> : null}
        </>
      ) : null}
      <button className="mt-1 h-8 px-3 rounded-lg border border-primary-200 text-sm font-medium text-grey-900 hover:bg-primary-50 self-start" onClick={onSchedule}>Reschedule</button>
    </div>
  ) : (
    <>
      <div className="py-2 text-sm text-grey-500 flex items-center gap-2"><Icon name="v:info" size={16} color="var(--c-grey-500)" />No screening interview scheduled</div>
      <button className="mt-1.5 h-8 px-3 rounded-lg border border-dashed border-primary-300 text-sm font-medium text-primary-1000 hover:bg-primary-50 self-start" onClick={onSchedule}>+ Schedule interview</button>
    </>
  );
  return (
    <div data-v1="" className={className}>
      {head}
      {has ? (
        <div className="mt-3 pt-3 border-t border-primary-100">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-grey-600">Interview notes{notes.length ? ` · ${notes.length}` : ''}</span>
            <button type="button" className="text-xs font-medium text-primary-1000 hover:underline" aria-haspopup="dialog" aria-expanded="false" onClick={onNotes}>{notes.length ? 'All notes' : '+ Add note'}</button>
          </div>
          {notes.length ? (
            notes.slice(0, 2).map((n, i) => (
              <div key={i} className="flex gap-2 py-1.5">
                <Avatar name={n.by} size={22} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <b className="font-medium text-grey-900 truncate">{n.by}</b>
                    {n.sys ? null : <NoteRoleBadge role={n.role === 'partner' ? 'partner' : 'admin'} />}
                    <span className="text-grey-500 shrink-0">· {n.at}</span>
                  </div>
                  <div className="text-sm text-grey-900 line-clamp-2">{n.t}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-xs text-grey-500">No interview notes yet</div>
          )}
        </div>
      ) : null}
    </div>
  );
}
