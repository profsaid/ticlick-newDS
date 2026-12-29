import { useState, type ReactNode } from 'react';
import { StatusConfirmDialog } from '@/components/organisms/StatusConfirmDialog';
import type { ExitDialogResult } from '@/components/organisms/ExitDialog';
import type { ExitRefundChoice } from '@/components/molecules/ExitRefund';
import { ExitRefundDialog } from '@crm/shared/ledger/ExitRefundDialog';
import { afterExit } from '@crm/shared/ledger/store';
import { RejectWithdrawalDialog } from '@/components/organisms/RejectWithdrawalDialog';
import { StatusToast } from '@/components/molecules/StatusToast';
import { BigToast } from '@/components/molecules/BigToast';
import { exitText, type ExitRecord, type ProgramStatus, type StatusToastKind, type WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag';
import type { StatusActionId } from '@/components/molecules/ParticipantStatusMenu';

/** A participant's record in one program, as far as the Exit feature is concerned (prototype `r.pstat`, `r.exit`, `r.done`, `r.arch`, `r.wreq`). */
export interface ProgramRecord {
  /** Row id (`PX110`) when the record belongs to a table row; the shared status store keys on it. */
  id?: string;
  name: string;
  program: string;
  stage: string;
  status: ProgramStatus;
  exit?: ExitRecord | null;
  done?: { at: string; by: string } | null;
  archived?: boolean;
  withdrawalRequest?: WithdrawalRequest | null;
  /** A rejected request (13 Dec): the reason, date, admin and the request it answered (prototype `r.wrej`). */
  withdrawalRejected?: { why: string; at: string; by: string; req: WithdrawalRequest | null } | null;
  deleted?: boolean;
}

const ADMIN = 'Saeed Gamal';
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

type Open = null | { kind: 'complete' | 'back' | 'delete' | 'reject'; rec: ProgramRecord } | { kind: 'exit'; request: boolean; rec: ProgramRecord };
type Toast = null | { kind: StatusToastKind | 'plain'; message: string; sub: string; undo: ProgramRecord };

/**
 * The Exit feature's status changes for any record (prototype `pstDo`): menu row → confirm / exit dialog → save → toast with Undo.
 * `onCommit` receives every saved record (and the previous one on Undo); the dialogs and toast are in `ui`.
 */
export function useStatusFlowCore(onCommit: (next: ProgramRecord) => void) {
  const [open, setOpen] = useState<Open>(null);
  const [toast, setToast] = useState<Toast>(null);

  const save = (before: ProgramRecord, next: ProgramRecord, kind: StatusToastKind | 'plain', message: string, sub: string) => {
    onCommit({ ...next, done: next.status === 'Completed' ? next.done : null });
    setOpen(null);
    setToast({ kind, message, sub, undo: before });
  };

  const select = (rec: ProgramRecord, id: StatusActionId) => {
    if (id === 'complete' || id === 'back') setOpen({ kind: id, rec });
    else if (id === 'del') setOpen({ kind: 'delete', rec });
    else if (id === 'exit') setOpen({ kind: 'exit', request: false, rec });
    else if (id === 'wAccept') setOpen({ kind: 'exit', request: true, rec });
    else if (id === 'wReject') setOpen({ kind: 'reject', rec }) /* 13 Dec: a reason is required */;
    else if (id === 'arch') save(rec, { ...rec, archived: true }, 'arch', 'Archived', `${rec.name} is in the Archived tab now.`);
    else if (id === 'unarch') save(rec, { ...rec, archived: false }, 'unarch', 'Unarchived', `${rec.name} is back in the ${rec.status} tab`);
  };

  const complete = (rec: ProgramRecord) => save(rec, { ...rec, status: 'Completed', done: { at: today(), by: ADMIN }, withdrawalRequest: null }, 'complete', 'Marked as complete', `${rec.name} · ${rec.program}`);

  const onExit = (rec: ProgramRecord, r: ExitDialogResult, choice: ExitRefundChoice | null) => {
    const exit: ExitRecord = { reason: r.reason, sub: r.sub, other: r.other, note: r.note, at: today(), by: ADMIN };
    save(rec, { ...rec, status: 'Exited', exit, withdrawalRequest: null }, 'exit', 'Marked as exit', `${rec.name} · ${exitText(exit)}`);
    if (rec.id && choice) afterExit(rec.id, choice);
  };

  const undo = () => { if (toast) onCommit(toast.undo); setToast(null); };
  const rec = open?.rec;
  const ui: ReactNode = (
    <>
      {open?.kind === 'reject' && rec ? (
        <RejectWithdrawalDialog open name={rec.name} program={rec.program} request={rec.withdrawalRequest} onCancel={() => setOpen(null)}
          onConfirm={(why) => save(rec, { ...rec, withdrawalRequest: null, withdrawalRejected: { why, at: today(), by: ADMIN, req: rec.withdrawalRequest ?? null } }, 'plain', 'Withdrawal request rejected', `${rec.name} stays active in ${rec.program} · Reason: ${why}`)} />
      ) : null}
      {open && rec && open.kind !== 'exit' && open.kind !== 'reject' ? (
        <StatusConfirmDialog open kind={open.kind} name={rec.name} program={rec.program} stage={rec.stage}
          status={rec.status === 'Active' ? undefined : rec.status} exit={rec.exit} archived={rec.archived}
          onCancel={() => setOpen(null)}
          onConfirm={() => {
            if (open.kind === 'complete') complete(rec);
            else if (open.kind === 'back') save(rec, { ...rec, status: 'Active', exit: null, done: null, archived: false }, 'back', 'Moved back to active', `${rec.name} · ${rec.program}`);
            else save(rec, { ...rec, deleted: true }, 'del', 'Record deleted', `${rec.name} · ${rec.program}`);
          }} />
      ) : null}
      {open?.kind === 'exit' && rec ? (
        <ExitRefundDialog ledgerId={rec.id} open name={rec.name} program={rec.program} request={open.request} onCancel={() => setOpen(null)} onConfirm={(r, choice) => onExit(rec, r, choice)}
          defaultValue={open.request ? { reason: 'withdrawn', sub: 'Student asked to withdraw', note: rec.withdrawalRequest ? `Request from the Student Portal: “${rec.withdrawalRequest.why}”` : '' } : undefined} />
      ) : null}
      {toast ? (toast.kind === 'plain'
        ? <BigToast message={toast.message} sub={toast.sub} onUndo={undo} onClose={() => setToast(null)} />
        : <StatusToast kind={toast.kind} message={toast.message} sub={toast.sub} onUndo={undo} onClose={() => setToast(null)} />) : null}
    </>
  );

  return { select, complete, ui };
}

/** One record's status changes held in local state (the participant profile page). */
export function useStatusFlow(initial: ProgramRecord) {
  const [rec, setRec] = useState(initial);
  const core = useStatusFlowCore(setRec);
  return { record: rec, onSelect: (id: StatusActionId) => core.select(rec, id), ui: core.ui };
}
