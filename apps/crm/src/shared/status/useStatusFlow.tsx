import { useState, type ReactNode } from 'react';
import { StatusConfirmDialog } from '@/components/organisms/StatusConfirmDialog';
import { ExitDialog, type ExitDialogResult } from '@/components/organisms/ExitDialog';
import { StatusToast } from '@/components/molecules/StatusToast';
import { BigToast } from '@/components/molecules/BigToast';
import { exitText, type ExitRecord, type ProgramStatus, type StatusToastKind, type WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag';
import type { StatusActionId } from '@/components/molecules/ParticipantStatusMenu';

/** A participant's record in one program, as far as the Exit feature is concerned (prototype `r.pstat`, `r.exit`, `r.done`, `r.arch`, `r.wreq`). */
export interface ProgramRecord {
  name: string;
  program: string;
  stage: string;
  status: ProgramStatus;
  exit?: ExitRecord | null;
  done?: { at: string; by: string } | null;
  archived?: boolean;
  withdrawalRequest?: WithdrawalRequest | null;
  deleted?: boolean;
}

const ADMIN = 'Saeed Gamal';
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

type Open = null | { kind: 'complete' | 'back' | 'delete' } | { kind: 'exit'; request: boolean };
type Toast = null | { kind: StatusToastKind | 'plain'; message: string; sub: string; undo: ProgramRecord };

/**
 * The Exit feature's status changes for one record (prototype `pstDo`): menu row → confirm / exit dialog → save → toast with Undo.
 * Local state for now; when the backend exists, `save` becomes a mutation through the data layer.
 */
export function useStatusFlow(initial: ProgramRecord) {
  const [rec, setRec] = useState(initial);
  const [open, setOpen] = useState<Open>(null);
  const [toast, setToast] = useState<Toast>(null);

  const save = (next: ProgramRecord, kind: StatusToastKind | 'plain', message: string, sub: string) => {
    const before = rec;
    setRec({ ...next, done: next.status === 'Completed' ? next.done : null });
    setOpen(null);
    setToast({ kind, message, sub, undo: before });
  };

  const onSelect = (id: StatusActionId) => {
    if (id === 'complete' || id === 'back') setOpen({ kind: id });
    else if (id === 'del') setOpen({ kind: 'delete' });
    else if (id === 'exit') setOpen({ kind: 'exit', request: false });
    else if (id === 'wAccept') setOpen({ kind: 'exit', request: true });
    else if (id === 'wReject') save({ ...rec, withdrawalRequest: null }, 'plain', 'Withdrawal request rejected', `${rec.name} stays active in ${rec.program}`);
    else if (id === 'arch') save({ ...rec, archived: true }, 'arch', 'Archived', `${rec.name} is in the Archived tab now.`);
    else if (id === 'unarch') save({ ...rec, archived: false }, 'unarch', 'Unarchived', `${rec.name} is back in the ${rec.status} tab`);
  };

  const onExit = (r: ExitDialogResult) => {
    const exit: ExitRecord = { reason: r.reason, sub: r.sub, other: r.other, note: r.note, at: today(), by: ADMIN };
    save({ ...rec, status: 'Exited', exit, withdrawalRequest: null }, 'exit', 'Marked as exit', `${rec.name} · ${exitText(exit)}`);
  };

  const ui: ReactNode = (
    <>
      {open && open.kind !== 'exit' ? (
        <StatusConfirmDialog open kind={open.kind} name={rec.name} program={rec.program} stage={rec.stage}
          status={rec.status === 'Active' ? undefined : rec.status} exit={rec.exit} archived={rec.archived}
          onCancel={() => setOpen(null)}
          onConfirm={() => {
            if (open.kind === 'complete') save({ ...rec, status: 'Completed', done: { at: today(), by: ADMIN }, withdrawalRequest: null }, 'complete', 'Marked as complete', `${rec.name} · ${rec.program}`);
            else if (open.kind === 'back') save({ ...rec, status: 'Active', exit: null, done: null, archived: false }, 'back', 'Moved back to active', `${rec.name} · ${rec.program}`);
            else save({ ...rec, deleted: true }, 'del', 'Record deleted', `${rec.name} · ${rec.program}`);
          }} />
      ) : null}
      {open?.kind === 'exit' ? (
        <ExitDialog open name={rec.name} program={rec.program} request={open.request} onCancel={() => setOpen(null)} onConfirm={onExit}
          defaultValue={open.request ? { reason: 'withdrawn', sub: 'Student asked to withdraw', note: rec.withdrawalRequest ? `Request from the Student Portal: “${rec.withdrawalRequest.why}”` : '' } : undefined} />
      ) : null}
      {toast ? (toast.kind === 'plain'
        ? <BigToast message={toast.message} sub={toast.sub} onUndo={() => { setRec(toast.undo); setToast(null); }} onClose={() => setToast(null)} />
        : <StatusToast kind={toast.kind} message={toast.message} sub={toast.sub} onUndo={() => { setRec(toast.undo); setToast(null); }} onClose={() => setToast(null)} />) : null}
    </>
  );

  return { record: rec, onSelect, ui };
}
