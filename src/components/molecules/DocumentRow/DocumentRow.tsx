import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { DocGlyph, DocumentStatusIcon, DOC_PILL } from '@/components/molecules/DocumentStatusIcon';
import type { DocStatus } from '@/components/molecules/DocumentStatusIcon';

export type DocumentRowKind = 'required' | 'provided' | 'requested';
export type DocumentRowOp = 'priv' | 'remind' | 'up' | 'del';

export interface DocumentRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** `required` = required by the program (status cell on the right) · `provided` = admin provided it to the student (visibility pill, privacy / delete) · `requested` = admin requested it from this student (Uploaded / Notified / Not uploaded pill). */
  kind: DocumentRowKind;
  /** Document name. */
  name: string;
  /** Student's first name (used in the sub line and in tooltips). */
  first: string;
  /** `required`: status of the document. `provided`: `Visible` or `Internal`. `requested`: `Uploaded` or anything else (not uploaded). */
  status: string;
  /** Date (uploaded / status date). */
  at?: string;
  /** `provided`: who uploaded it. */
  by?: string;
  /** `requested`: admin who uploaded it for the student. */
  upBy?: string;
  /** `requested`: date the reminder was sent. */
  rem?: string;
  /** `required`: reminder date; with `Not uploaded` the cell shows Notified. */
  remind?: string;
  /** `required`: rejection reason for the cell tooltip. */
  why?: string;
  /** An action button was pressed (privacy, reminder, upload, delete). */
  onOp?: (op: DocumentRowOp) => void;
  /** The status cell was pressed (opens the details pop-up). */
  onInfo?: () => void;
}

const Doc = () => (
  <span className="w-10 h-10 rounded-xl bg-primary-50 text-primary-1000 flex items-center justify-center shrink-0"><Icon name="v:file" size={20} /></span>
);

/** Row of the student's Documents list (prototype `docsBlock`): file icon, name, sub line and a status cell (required) or a pill plus action buttons (other documents). */
export function DocumentRow({ kind, name, first, status, at, by, upBy, rem, remind, why, onOp, onInfo, className, ...rest }: DocumentRowProps) {
  const root = clsx('card !rounded-xl p-4 flex items-center gap-3', className);
  if (kind === 'required') {
    const s0 = status === 'Not sent' ? 'Not uploaded' : status;
    const s = s0 === 'Not uploaded' && remind ? 'Notified' : s0;
    return (
      <div className={root} {...rest}>
        <Doc />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-grey-1000 truncate">{name}</div>
          <div className="text-xs text-grey-600">Required by the program{at ? ` · ${at}` : ''}</div>
        </div>
        <DocumentStatusIcon doc={name} status={s as DocStatus} why={why} at={at} onClick={onInfo} />
      </div>
    );
  }
  const prov = kind === 'provided';
  const uploaded = status === 'Uploaded';
  const sub = prov
    ? `Provided to ${first} · uploaded by ${by} · ${at}`
    : uploaded
      ? `Requested from ${first} · uploaded ${at}${upBy ? ` by ${upBy} (admin)` : ''}`
      : `Requested from ${first}${rem ? ` · reminder sent ${rem}` : ''}`;
  const op = (o: DocumentRowOp, label: string, icon: ReactNode) => (
    <button key={o} type="button" className="iconbtn !w-9 !h-9" aria-label={label} data-tip={label} data-op={o} onClick={() => onOp?.(o)}>
      {icon}
    </button>
  );
  const col = 'var(--c-grey-800)';
  const pill = prov
    ? (() => { const [c, g] = DOC_PILL[status as 'Visible' | 'Internal']; return <span className={`doc-pill ${c}`}><DocGlyph kind={status === 'Visible' ? 'eye' : 'lock'} color={g} />{status}</span>; })()
    : uploaded
      ? <span className="doc-pill bg-green-100 text-green-700"><DocGlyph kind="tick" color="var(--raw-057a55)" />Uploaded</span>
      : rem
        ? <span className="doc-pill bg-blue-100 text-blue-700"><DocGlyph kind="dot" color="var(--c-blue-700)" />Notified</span>
        : <span className="doc-pill border border-dashed border-grey-300 text-grey-500">Not uploaded</span>;
  return (
    <div className={root} {...rest}>
      <Doc />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-grey-1000 truncate">{name}</div>
        <div className="text-xs text-grey-600 truncate">{sub}</div>
      </div>
      {pill}
      <span className="flex items-center gap-1">
        {prov
          ? op('priv', status === 'Visible' ? 'Make internal' : `Show to ${first}`, <DocGlyph kind={status === 'Visible' ? 'lock' : 'eye'} color={col} size={18} />)
          : uploaded
            ? null
            : (
              <>
                {op('remind', 'Send reminder', <Icon name="v:bell" size={18} color={col} />)}
                {op('up', `Upload for ${first}`, (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={col} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M4 14v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" /></svg>
                ))}
              </>
            )}
        {op('del', 'Delete', <Icon name="v:trash" size={18} color="var(--c-red-600)" />)}
      </span>
    </div>
  );
}
