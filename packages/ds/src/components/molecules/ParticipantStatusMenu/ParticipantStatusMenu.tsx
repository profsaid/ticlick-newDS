import { useEffect, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { WithdrawalRequestCard } from '@/components/molecules/WithdrawalRequestCard';
import { PstIcon, exitText } from '@/components/molecules/ParticipantStatusTag/shared';
import type { DoneRecord, ExitRecord, ProgramStatus, PstVxName, WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag/shared';
import { useDismiss, useExpanded } from '@/components/molecules/Popover/usePlacement';

/** What a menu row / the request card asks for (prototype `data-pk`). */
export type StatusActionId = 'complete' | 'exit' | 'wAccept' | 'wReject' | 'back' | 'arch' | 'unarch' | 'del' | 'refund';

/** An extra row under the status rows (prototype `o.extra`, e.g. the profile menu's "Edit participant"). */
export interface StatusMenuExtra {
  label: string;
  /** Registry icon, e.g. `v:edit`. */
  icon: string;
  onSelect?: () => void;
}

export interface ParticipantStatusMenuProps {
  /** Current status in this program. */
  status: ProgramStatus;
  /** Program name for the header "Status in <b>program</b> only". Default "this program". */
  program?: string;
  /** Exit record (Exited: shown as "Exited · reason" with date and admin). */
  exit?: ExitRecord | null;
  /** Complete record (Completed: date and admin). */
  done?: DoneRecord | null;
  /** Archived record: " · Archived" after the date line, and the table menu offers Unarchive. */
  archived?: boolean;
  /** Open withdrawal request (Active only): shows the request card with Accept / Reject. */
  withdrawalRequest?: WithdrawalRequest | null;
  /** Table row menu: no helper text, adds Archive / Unarchive and Delete (Exited). */
  table?: boolean;
  /** Table row menu of an exited participant: adds "Refund" (for admins who may refund). */
  refund?: boolean;
  /** Extra rows in a second block. */
  extra?: StatusMenuExtra[];
  /** A status row or Accept / Reject was picked. The menu closes (`onClose`) first, as the prototype does. */
  onSelect?: (id: StatusActionId) => void;
  /** Esc, press outside (anchored), Tab, and after a pick. */
  onClose?: () => void;
  /** The trigger (the status tag). When given, the menu is portalled to `body`, `position:fixed`, 6 px under it, flipped above when it does not fit, clamped 8 px into the window. Without it the menu is drawn in the flow. */
  anchor?: HTMLElement | null;
  /** Align the right edge to the trigger's right edge (table rows). */
  right?: boolean;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Focus the first row on open (prototype does). Default: on in anchored mode, off inline. */
  autoFocus?: boolean;
  className?: string;
}

interface Opt { id: StatusActionId; icon: PstVxName; color: string; label: string; help: string; red?: boolean }

/** Prototype `pstOpts(r, o)` (4cb1a0c). */
export function statusOptions(status: ProgramStatus, archived: boolean | undefined, table: boolean | undefined, refund?: boolean): Opt[] {
  const L = baseOptions(status, archived, table);
  if (refund && table && status === 'Exited') L.splice(1, 0, { id: 'refund', icon: 'rotate-left', color: 'var(--c-primary-1000)', label: 'Refund', help: 'Return payments the student made for this program.' });
  return L;
}
function baseOptions(status: ProgramStatus, archived: boolean | undefined, table: boolean | undefined): Opt[] {
  const back: Opt = { id: 'back', icon: 'rotate-left', color: 'var(--c-grey-800)', label: 'Move back to active', help: 'If the status was set by mistake. The participant goes back to the same stage.' };
  if (status === 'Active') {
    return [
      { id: 'complete', icon: 'tick-circle', color: 'var(--c-green-500)', label: 'Mark as complete', help: 'The program finished. You can archive the record later.' },
      { id: 'exit', icon: 'logout', color: 'var(--c-red-600)', red: true, label: 'Mark as exit', help: 'The participant left the program. You’ll pick a reason.' },
    ];
  }
  const del: Opt = { id: 'del', icon: 'trash-x', color: 'var(--c-red-600)', red: true, label: 'Delete', help: '' };
  if (table && archived) {
    return [{ id: 'unarch', icon: 'archive-out', color: 'var(--c-grey-800)', label: 'Unarchive', help: '' }, ...(status === 'Exited' ? [del] : [])];
  }
  return [back, ...(table ? [{ id: 'arch' as const, icon: 'archive-box' as const, color: 'var(--c-grey-800)', label: 'Archive', help: '' }, ...(status === 'Exited' ? [del] : [])] : [])];
}

/** Prototype `pstPop(anchor, r, o)` — the status menu (`.popover.pst-pop`, 320 px): "Status in <program> only", who / when for Completed and Exited, the withdrawal request card, one row per option with helper text, optional extra rows. Arrow keys move between rows, Esc closes. */
export function ParticipantStatusMenu({
  status, program, exit, done, archived, withdrawalRequest, table, refund, extra = [], onSelect, onClose, anchor, right, open = true, autoFocus, className,
}: ParticipantStatusMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rows = statusOptions(status, archived, table, refund);
  const rec = status === 'Exited' ? exit : status === 'Completed' ? done : null;

  useExpanded(anchor, open);
  useDismiss(ref, anchor, open, onClose);
  useLayoutEffect(() => {
    const p = ref.current;
    if (!p || !anchor || !open) return;
    const r = anchor.getBoundingClientRect();
    let left = right ? r.right - p.offsetWidth : r.left;
    left = Math.max(8, Math.min(left, innerWidth - p.offsetWidth - 8));
    let top = r.bottom + 6;
    if (top + p.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - p.offsetHeight - 6);
    p.style.left = `${left}px`;
    p.style.top = `${top}px`;
  }, [anchor, open, right, status, rows.length, extra.length, withdrawalRequest]);
  useEffect(() => {
    if (!open || !(autoFocus ?? !!anchor)) return;
    (ref.current?.querySelector<HTMLElement>('.pst-o') ?? ref.current?.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
  }, [open, autoFocus, anchor]);

  if (!open) return null;
  const pick = (id: StatusActionId) => { onClose?.(); onSelect?.(id); };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('button') ?? [])];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const cur = items.indexOf(document.activeElement as HTMLElement);
      items[(cur + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    } else if (e.key === 'Escape') { onClose?.(); anchor?.focus(); } else if (e.key === 'Tab') onClose?.();
  };
  const style: CSSProperties | undefined = anchor ? undefined : { position: 'static' };
  const node = (
    <div ref={ref} className={clsx('popover pst-pop', className)} role="menu" aria-label="Participant status" style={style} onKeyDown={onKey} onClick={(e) => e.stopPropagation()}>
      <div className="pst-h">Status in <b>{program || 'this program'}</b> only</div>
      {status !== 'Active' ? (
        <div className="pst-now">
          {rec ? (
            <>
              {status === 'Exited' ? `Exited · ${exitText(exit)}` : 'Completed'}
              <span className="block text-grey-500">{rec.at} · by {rec.by}{archived ? ' · Archived' : ''}</span>
            </>
          ) : null}
        </div>
      ) : null}
      {withdrawalRequest && status === 'Active' ? (
        <WithdrawalRequestCard at={withdrawalRequest.at} why={withdrawalRequest.why} onAccept={() => pick('wAccept')} onReject={() => pick('wReject')} />
      ) : null}
      <div className="pst-l">
        {rows.map((x) => (
          <button key={x.id} type="button" role="menuitem" className={clsx('pst-o', x.red && 'is-r')} onClick={() => pick(x.id)}>
            <PstIcon name={x.icon} size={20} color={x.color} />
            <span className="min-w-0 flex-1">
              <span className="pst-t">{x.label}</span>
              {table ? null : <span className="pst-d">{x.help}</span>}
            </span>
          </button>
        ))}
      </div>
      {extra.length ? (
        <div className="pst-l pst-x">
          {extra.map((x, i) => (
            <button key={i} type="button" role="menuitem" className="pst-o" onClick={() => { onClose?.(); x.onSelect?.(); }}>
              {x.icon ? <Icon name={x.icon} size={18} color="var(--c-grey-800)" /> : <span className="w-[18px] h-[18px] shrink-0" aria-hidden="true" /> /* the prototype's `lock` draws nothing */}
              <span className="pst-t !font-normal">{x.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
  return anchor ? createPortal(node, document.body) : node;
}
