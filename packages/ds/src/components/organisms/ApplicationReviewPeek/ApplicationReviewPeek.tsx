import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { Tooltip } from '@/components/atoms/Tooltip';
import { DOC_PILL } from '@/components/molecules/DocumentStatusIcon';
import { ExpandIcon } from '@/components/organisms/SideProfile';

/** Review state of the shared application (prototype `saPill`). */
export type ReviewStatus = 'Pending' | 'Approved' | 'Rejected';
const REVIEW_PILL: Record<ReviewStatus, string> = { Pending: 'bg-yellow-100 text-yellow-800', Approved: 'bg-green-100 text-green-700', Rejected: 'bg-red-100 text-red-600' };
/** School status colours (prototype `UA_CLS`). */
export const SCHOOL_STATUS_CLASS: Record<string, string> = {
  Shortlisted: 'bg-grey-100 text-grey-700', Preparing: 'bg-yellow-100 text-yellow-800', Submitted: 'bg-blue-100 text-blue-700', 'Offer received': 'bg-secondary-100 text-secondary-1100',
  'Offer accepted': 'bg-primary-100 text-primary-1000', Confirmed: 'bg-green-100 text-green-700', Enrolled: 'bg-green-100 text-green-700', Closed: 'bg-grey-100 text-grey-700',
};

/** One school application under the shared application. */
export interface PeekSchool {
  id: string;
  /** Major (program) name. */
  major: string;
  /** School name. */
  school: string;
  /** Country name. */
  country: string;
  /** Level (Bachelor, Master). */
  level: string;
  /** School status (Preparing, Submitted …). */
  status: string;
  /** Still waiting for the agency's review: grey "Awaiting review" pill. */
  awaiting?: boolean;
  /** Intake, e.g. `Feb 2027`. */
  intake: string;
  /** Application channel (Direct, ApplyBoard, Edvoy). */
  channel: string;
  /** Application fee; empty = "No fee". */
  fee?: string;
}

/** A group of answers: Main Information, Education … */
export interface PeekSection {
  title: string;
  /** `Core` = Core Application, `Program` = Program questions. */
  tag: 'Core' | 'Program';
  rows: [label: string, value: string][];
}

/** A document row with its status. */
export interface PeekDocument { name: string; status: string }

export interface ApplicationReviewPeekProps {
  /** Student. */
  name: string;
  /** Application code (`#APP-2610077`). */
  code?: string;
  /** Submitted date as shown. */
  submitted?: string;
  /** Review status. */
  status: ReviewStatus;
  /** Approved: "Approved by …" line; Rejected: the reason line. */
  decision?: string;
  /** School programs covered by the application. */
  schools: PeekSchool[];
  /** The school chip chosen at the top (index in `schools`). Default first. */
  schoolIndex?: number;
  /** Answer groups. */
  sections: PeekSection[];
  /** The documents. */
  documents: PeekDocument[];
  /** Position among the pending applications (`3 of 600 pending`): Previous / Next show only for a pending one. */
  position?: { index: number; total: number };
  /** Draw in the page flow with this height instead of fixed to the right edge (stories, docs). */
  inlineHeight?: number;
  onPrev?: () => void;
  onNext?: () => void;
  onOpenFull?: () => void;
  onClose?: () => void;
  onSchoolChange?: (index: number) => void;
  onDocument?: (name: string) => void;
  onReject?: () => void;
  onApprove?: () => void;
}

const Pill = ({ children, className }: { children: ReactNode; className: string }) => <span className={clsx('pill !h-6 !text-[12px] shrink-0', className)}>{children}</span>;

/** Major + school line of a school application (`uaPrg`). */
function SchoolLine({ s }: { s: PeekSchool }) {
  return (
    <div className="leading-tight min-w-0">
      <span className="cell text-grey-900">{s.major}</span>
      <span className="sub2 truncate">{s.school} · {s.country} · {s.level}</span>
    </div>
  );
}
const StatusPill = ({ s }: { s: PeekSchool }) => (s.awaiting ? <Pill className="bg-grey-100 text-grey-700">Awaiting review</Pill> : <Pill className={SCHOOL_STATUS_CLASS[s.status]}>{s.status}</Pill>);

/**
 * The application review peek (prototype `saPeek`): a side preview of the shared Study Abroad application, same shell as the side profile.
 * Header with "n of m pending" and Previous / Next, student card with counts, decision line, school chips, the chosen school's card, the answer groups
 * (Core Application / Program questions), documents with their status, the schools it covers, and the Reject / Approve bar while the review is pending.
 */
export function ApplicationReviewPeek({ name, code, submitted, status, decision, schools, schoolIndex = 0, sections, documents, position, inlineHeight, onPrev, onNext, onOpenFull, onClose, onSchoolChange, onDocument, onReject, onApprove }: ApplicationReviewPeekProps) {
  const P = status === 'Pending';
  const U = schools[schoolIndex] ?? schools[0];
  const ok = documents.filter((d) => d.status === 'Approved').length;
  const need = documents.length - ok;
  const n = schools.length;
  const stLabel = status === 'Pending' ? 'Pending review' : status;
  const short = (s: PeekSchool) => `${s.major} · ${s.school.replace(/^(The )?University of /, '').replace(/ University$/, '')}`;
  return (
    <aside className={clsx('pv-drawer', inlineHeight && 'pv-still')} role="dialog" aria-label={`${name} application preview`} style={inlineHeight ? { position: 'relative', height: inlineHeight, animation: 'none' } : undefined}>
      <div className="h-14 shrink-0 px-3 bg-white border-b border-primary-200 flex items-center gap-1">
        {P && position ? (
          <>
            <IconButton icon="v:chevU" iconSize={18} size="36" aria-label="Previous pending application" disabled={position.index <= 0} onClick={onPrev} />
            <IconButton icon="v:chevD" iconSize={18} size="36" aria-label="Next pending application" disabled={position.index >= position.total - 1} onClick={onNext} />
            <span className="text-sm text-grey-600 ml-1 tabular-nums">{position.index + 1} of {position.total} pending</span>
          </>
        ) : <span className="text-sm font-medium text-grey-900 ml-2">Application</span>}
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="iconbtn !w-9 !h-9" aria-label="Open full application" title="Open full application" onClick={onOpenFull}><ExpandIcon /></button>
          <IconButton icon="v:x" iconSize={18} size="36" aria-label="Close preview" title="Close (Esc)" onClick={onClose} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        <div className="card !rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Avatar name={name} size={48} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2"><span className="text-base font-semibold text-grey-1000 truncate">{name}</span><span className={clsx('pill !h-6', REVIEW_PILL[status])}>{stLabel}</span></div>
              <div className="text-xs text-grey-600">{code ?? ''} · Submitted {submitted ?? '—'}</div>
              <div className="text-xs text-grey-600 mt-1">{n} school program{n === 1 ? '' : 's'}</div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-primary-100 text-center">
            {([['Schools', n], ['Documents', `${ok}/${documents.length}`], ['Answers', '100%']] as const).map(([k, v]) => (
              <div key={k} className="rounded-lg bg-grey-50 py-2"><div className="text-base font-semibold text-grey-1000">{v}</div><div className="text-[11px] text-grey-600">{k}</div></div>
            ))}
          </div>
          <button type="button" className="btn btn-w h-10 w-full mt-3" onClick={onOpenFull}><ExpandIcon />Open full application</button>
        </div>
        {!P ? (
          <div className={clsx('rounded-xl border px-3 py-2.5 text-sm', status === 'Approved' ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-700')}>{decision}</div>
        ) : null}
        {n ? (
          <>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="School applications">
              {schools.map((u, i) => {
                const on = u === U;
                const chip = (
                  <button key={u.id} type="button" role="tab" aria-selected={on} className={clsx('h-9 max-w-full px-3 rounded-full border text-sm inline-flex items-center gap-1.5', on ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 bg-white text-grey-700 hover:bg-primary-50')} data-tico="0" onClick={() => onSchoolChange?.(i)}>
                    <span className="truncate max-w-[220px]">{short(u)}</span>
                  </button>
                );
                return <Tooltip key={u.id} content={`${u.major} · ${u.school}`}>{chip}</Tooltip>;
              })}
            </div>
            <div className="card !rounded-xl p-4">
              <div className="flex items-start justify-between gap-3"><div className="min-w-0"><SchoolLine s={U} /></div><StatusPill s={U} /></div>
              <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                {([['Intake', U.intake], ['Channel', U.channel], ['Application fee', U.fee || 'No fee']] as const).map(([k, v]) => (
                  <div key={k}><div className="text-grey-600">{k}</div><div className="text-grey-1000 font-medium text-sm">{v}</div></div>
                ))}
              </div>
            </div>
          </>
        ) : null}
        <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-grey-700">One application for all {n} school program{n === 1 ? '' : 's'}: the Core Application plus the program questions. The answers below are the same for each of them.</div>
        {sections.map((s) => (
          <div key={s.title} className="card !rounded-xl p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-semibold text-grey-1000 min-w-0">{s.title}</span>
              <Tooltip content={s.tag === 'Core' ? 'Core Application — answered once in the student profile' : 'Asked by this program — shared by all its schools'}>
                <span className="pill !h-6 !text-[11px] bg-primary-100 text-primary-1000 shrink-0">{s.tag === 'Core' ? 'Core Application' : 'Program questions'}</span>
              </Tooltip>
            </div>
            {s.rows.map(([k, v]) => (String(v).length > 36 || String(k).length > 34 ? (
              <div key={k} className="text-sm py-1.5"><div className="text-grey-600">{k}</div><div className="text-grey-1000 font-medium" dir="auto">{v || '—'}</div></div>
            ) : (
              <div key={k} className="flex items-start justify-between gap-3 text-sm py-1"><span className="text-grey-600 shrink-0">{k}</span><span className="text-grey-1000 font-medium text-right min-w-0">{v || '—'}</span></div>
            )))}
          </div>
        ))}
        <div className="card !rounded-xl overflow-hidden">
          <div className="px-4 pt-4 pb-2 flex items-center justify-between"><span className="text-sm font-semibold text-grey-1000">Documents</span><span className="text-xs text-grey-600">{ok} of {documents.length} approved</span></div>
          {documents.map((d) => {
            const [cls] = (DOC_PILL as Record<string, [string, string, string]>)[d.status] ?? ['bg-grey-100 text-grey-700'];
            return (
              <button key={d.name} type="button" className="w-full flex items-center gap-3 px-4 py-2.5 border-t border-primary-100 text-left hover:bg-primary-50" onClick={() => onDocument?.(d.name)}>
                <span className="flex-1 min-w-0 text-sm text-grey-1000">{d.name}</span>
                <span className={clsx('doc-pill', cls)}>{d.status}</span>
                <Icon name="v:chevR" size={14} color="var(--c-grey-600)" />
              </button>
            );
          })}
        </div>
        <div className="card !rounded-xl overflow-hidden">
          <div className="px-4 pt-4 pb-2 text-sm font-semibold text-grey-1000">Covers {n} school application{n === 1 ? '' : 's'}</div>
          {schools.map((u) => <div key={u.id} className="px-4 py-2.5 border-t border-primary-100"><SchoolLine s={u} /></div>)}
        </div>
      </div>
      {P ? (
        <div className="shrink-0 bg-white border-t border-primary-200 p-3 flex flex-col gap-2">
          {need ? <div className="text-xs text-secondary-1100 font-medium">{need} document{need > 1 ? 's' : ''} not approved yet</div> : null}
          <div className="flex gap-2">
            <button type="button" className="btn btn-w h-10 px-4 !text-red-600" onClick={onReject}>Reject</button>
            <button type="button" className="btn btn-gr h-10 px-4 flex-1" onClick={onApprove}><Icon name="v:tickCircle" size={18} color="var(--c-green-500)" />Approve</button>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
