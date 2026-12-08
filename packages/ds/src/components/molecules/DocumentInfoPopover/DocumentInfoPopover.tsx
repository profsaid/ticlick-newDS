import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { DocGlyph, DOC_PILL } from '@/components/molecules/DocumentStatusIcon';

/** Which side the details are for: `false` = a document required from the student, `true` = a document provided to the student (admin side). */
export type DocInfoAction = 'view' | 'up' | 'remind' | 'ok' | 'no';

export interface DocumentInfoPopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Document name. */
  doc: string;
  /** Stored status: Approved, Pending, Rejected, Not uploaded, Visible, Internal … (`Not sent` counts as `Not uploaded`). */
  status: string;
  /** Student's first name. */
  first: string;
  /** Provided to the student (admin side) instead of required from the student. */
  admin?: boolean;
  /** Date of the status (uploaded / approved / rejected). */
  at?: string;
  /** Uploaded by (admin name). Empty = the student. */
  by?: string;
  /** Date a reminder was sent. With `Not uploaded` and not `admin`, the status shows as Notified. */
  rem?: string;
  /** Rejection reason. */
  why?: string;
  /** A button inside the pop-up was pressed (Open / Preview / Upload / Remind / Approve / Reject). */
  onAction?: (a: DocInfoAction) => void;
  /** Privacy changed (admin side). */
  onPrivacy?: (v: 'Visible' | 'Internal') => void;
}

const DOC_ON: Record<string, string> = { Approved: 'Approved on', Pending: 'Uploaded on', Rejected: 'Rejected on', Notified: 'Reminder sent', Visible: 'Uploaded on', Internal: 'Uploaded on' };
const PRIV_L = { Visible: 'Visible to student', Internal: 'Internal only' } as const;

const Row = ({ l, children }: { l: string; children: ReactNode }) => (
  <div className="flex items-start justify-between gap-3 text-sm py-1">
    <span className="text-grey-600 shrink-0">{l}</span>
    <span className="text-grey-1000 font-medium text-right min-w-0">{children}</span>
  </div>
);

/** Details pop-up of a document cell (prototype `docInfo`): status pill, dates, who uploaded, privacy (admin side) and the actions for that status. */
export function DocumentInfoPopover({ doc, status, first, admin = false, at, by, rem, why, onAction, onPrivacy, className, style, ...rest }: DocumentInfoPopoverProps) {
  const st = status === 'Not sent' ? 'Not uploaded' : status;
  const notif = !admin && st === 'Not uploaded' && !!rem;
  const s = notif ? 'Notified' : st;
  const date = notif ? rem : at;
  const empty = s === 'Not uploaded';
  const [cls, c, g] = notif ? ['bg-blue-100 text-blue-700', 'var(--c-blue-700)', 'dot' as const] : (DOC_PILL[s as keyof typeof DOC_PILL] ?? ['border border-dashed border-grey-300 text-grey-500', 'var(--c-grey-700)', 'none' as const]);
  const act = (k: DocInfoAction) => () => onAction?.(k);
  const Btn = ({ k, l, cl = 'btn-w' }: { k: DocInfoAction; l: string; cl?: string }) => (
    <button type="button" className={`btn ${cl} h-10 flex-1 justify-center !text-sm !px-2`} data-di={k} onClick={act(k)}>{l}</button>
  );

  let body: ReactNode;
  if (admin) {
    body = empty ? <div className="py-1 text-sm text-grey-600">Nothing uploaded for {first} yet.</div> : (
      <>
        <Row l="Uploaded on">{at || '—'}</Row>
        <Row l="Uploaded by">{by || 'Admin'}</Row>
        <div className="text-sm text-grey-600 mt-2 mb-1.5">Who can see it</div>
        <div className="seg2" role="radiogroup" aria-label="Privacy">
          {(['Visible', 'Internal'] as const).map((x) => (
            <button key={x} type="button" role="radio" aria-checked={status === x} className={status === x ? 'on' : ''} data-priv={x} onClick={() => onPrivacy?.(x)}>
              <DocGlyph kind={x === 'Visible' ? 'eye' : 'lock'} color={status === x ? 'var(--c-primary-1000)' : 'var(--c-grey-600)'} />{PRIV_L[x]}
            </button>
          ))}
        </div>
      </>
    );
  } else if (empty && !notif) {
    body = <div className="py-1 text-sm text-grey-600">{first} hasn’t uploaded it yet.</div>;
  } else if (notif) {
    body = (<><Row l="Reminder sent">{rem}</Row><div className="py-1 text-sm text-grey-600">Waiting for {first} to upload it.</div></>);
  } else {
    body = (
      <>
        <Row l={DOC_ON[s] ?? 'Date'}>{date || '—'}</Row>
        <Row l="Uploaded by">{by ? (<><span className="whitespace-nowrap">{by}</span>{' '}<span className="text-grey-500 font-normal whitespace-nowrap">(admin)</span></>) : first}</Row>
        {s === 'Rejected' && why ? <Row l="Reason">{why}</Row> : null}
      </>
    );
  }

  let actions: ReactNode;
  if (admin) actions = empty ? <Btn k="up" l="Upload" cl="btn-p" /> : (<><Btn k="view" l="Open" /><Btn k="up" l="Replace" /></>);
  else if (empty) actions = (<><Btn k="remind" l={notif ? 'Remind again' : 'Send reminder'} /><Btn k="up" l={`Upload for ${first}`} /></>);
  else if (s === 'Pending') actions = (
    <>
      <Btn k="view" l="Preview" />
      <button type="button" className="btn h-10 px-3 !text-sm bg-green-100 text-green-700 hover:bg-green-200" data-di="ok" onClick={act('ok')}>Approve</button>
      <button type="button" className="btn h-10 px-3 !text-sm bg-red-100 text-red-700 hover:bg-red-200" data-di="no" onClick={act('no')}>Reject</button>
    </>
  );
  else if (s === 'Rejected') actions = (<><Btn k="view" l="Open" /><Btn k="remind" l="Ask again" /></>);
  else actions = <Btn k="view" l="Open document" />;

  return (
    <div className={clsx('pop2 p-4', className)} style={{ width: 300, ...style }} role="dialog" aria-label={`${doc} details`} {...rest}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-grey-1000 truncate">{doc}</div>
          <div className="text-xs text-grey-600 mt-0.5">{admin ? 'Provided to the student' : 'Required from the student'}</div>
        </div>
        {empty
          ? <span className="doc-pill border border-dashed border-grey-300 text-grey-500 shrink-0">Not uploaded</span>
          : <span className={`doc-pill ${cls} shrink-0`}>{g !== 'none' ? <DocGlyph kind={g} color={c} /> : null}{s}</span>}
      </div>
      <div className="mt-3 pt-2 border-t border-primary-100">{body}</div>
      <div className="flex gap-2 mt-3">{actions}</div>
    </div>
  );
}
