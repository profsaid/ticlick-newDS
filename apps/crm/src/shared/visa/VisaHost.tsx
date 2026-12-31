import { useEffect, useState } from 'react';
import { editPax, restorePax } from '@crm/shared/status/paxEdits';
import { useQueryClient } from '@tanstack/react-query';
import { useApi, resourceKey } from '@crm/data';
import { RecordVisaDialog, UnlockVisaDialog, VisaNoteDialog, VisaReceivedDialog, type VisaEntry, type VisaReceivedEntry } from '@/components/organisms/VisaDialogs';
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog';
import { lastVisa, visaNextAction, visaStatus, visaToday, VISA_RESULT_SET, type VisaAttempt, type VisaRecord } from '@/utils/visa';
import { bigToast, removedToast } from '@crm/shared/toast/toast';
import { slugOf } from '@crm/shared/status/paxStatus';
import { EMPTY_VISA, savedVisa, saveVisa, type VisaRows } from './store';

/** `admin` (prototype `ADMIN_NAME`). */
const ADMIN = 'Saeed Gamal';
type Ask =
  | { kind: 'unlock' }
  | { kind: 'record'; index: number | null; fresh?: boolean }
  | { kind: 'received' }
  | { kind: 'delete'; attempt: string }
  | { kind: 'note' };
export type VisaCommand = 'unlock' | 'next' | 'note' | { edit: string } | { delete: string };
interface Target { program: string; id: string; name: string; stage: string }

let run: ((program: string, id: string, c: VisaCommand) => void) | null = null;
/** Starts a visa step of one participant: the cell, the side profile and the row menus call this. */
export const visaCommand = (program: string, id: string, c: VisaCommand) => run?.(program, id, c);

/** Mounted once in the app: every visa dialog of Cultural Exchange (prototype `ceVisaUnlock` / `ceVisaAct` / `ceVisaR` / `ceVisaD` / `ceVisaNote`). */
export function VisaHost() {
  const qc = useQueryClient();
  const api = useApi();
  const [t, setT] = useState<(Target & { ask: Ask; n: number }) | null>(null);
  useEffect(() => {
    let n = 0;
    run = (program, id, c) => {
      const k = `ce-profiles__${slugOf(program)}`;
      void qc.fetchQuery({ queryKey: resourceKey(k as never), queryFn: () => api.get(k as never) }).then((f) => {
        const row = (f as unknown as { rows: VisaRows }).rows[id];
        if (!row) return;
        const rec = savedVisa(program, id) ?? row.visa ?? EMPTY_VISA;
        let ask: Ask | null = null;
        if (c === 'unlock') ask = { kind: 'unlock' };
        else if (c === 'note') ask = { kind: 'note' };
        else if (c === 'next') {
          const a = visaNextAction(visaStatus(rec));
          const last = lastVisa(rec.vints);
          if (a?.act === 'unlock') ask = { kind: 'unlock' };
          else if (a?.act === 'attempt') ask = { kind: 'record', index: null, fresh: true };
          else if (a?.act === 'received' && last) ask = { kind: 'received' };
          else if (a) ask = { kind: 'record', index: last && last.res !== 'Refused' ? rec.vints.indexOf(last) : null };
        } else if ('edit' in c) ask = { kind: 'record', index: rec.vints.findIndex((v) => v.id === c.edit) };
        else ask = { kind: 'delete', attempt: c.delete };
        if (ask) setT({ program, id, name: row.h.name, stage: row.h.stage, ask, n: ++n });
      });
    };
    return () => { run = null; };
  }, [qc, api]);
  if (!t) return null;
  const { program, id, name, stage, ask } = t;
  const fileRow = () => (qc.getQueryData(resourceKey(`ce-profiles__${slugOf(program)}` as never)) as { rows: VisaRows } | undefined)?.rows[id];
  const current = (): VisaRecord => savedVisa(program, id) ?? fileRow()?.visa ?? EMPTY_VISA;
  const rec = current();
  const close = () => setT(null);
  const unlock = () => {
    const unsave = saveVisa(program, id, { ...current(), open: true, on: visaToday() });
    const was = editPax(program, id, { updWhat: 'Visa stage unlocked' });
    const undo = () => { unsave(); restorePax(program, id, was); };
    bigToast(`${name}: Visa stage unlocked`, undo);
  };

  if (ask.kind === 'unlock') {
    return <UnlockVisaDialog key={t.n} name={name} onBack={close} onUnlock={() => { unlock(); close(); }}
      onSchedule={() => { unlock(); setT({ ...t, ask: { kind: 'record', index: null }, n: t.n + 0.5 }); }} />;
  }
  if (ask.kind === 'note') {
    return <VisaNoteDialog key={t.n} onClose={close} onSave={(text) => { const r = current(); saveVisa(program, id, { ...r, notes: [...r.notes, { t: text, by: ADMIN, at: 'Just now' }] }); close(); }} />;
  }
  if (ask.kind === 'delete') {
    return (
      <ConfirmDialog key={t.n} title="Delete interview?" confirmLabel="Delete" destructive onCancel={close}
        onConfirm={() => { const r = current(); removedToast('Interview deleted', saveVisa(program, id, { ...r, vints: r.vints.filter((v) => v.id !== ask.attempt) })); close(); }}>
        <p className="text-grey-700">Are you sure you want to delete this visa interview?</p>
      </ConfirmDialog>
    );
  }
  const inVisa = stage === 'Visa';
  if (ask.kind === 'received') {
    const last = lastVisa(rec.vints)!;
    const save = (e: VisaReceivedEntry) => {
      const r = current();
      if (e.what === 'Visa received') {
        const undo = saveVisa(program, id, { ...r, vints: r.vints.map((v) => (v.id === last.id ? { ...v, recvOn: e.on, recvFile: e.file } : v)) });
        bigToast(`${name}: visa received · stays in Visa stage`, undo);
      } else {
        const undo = saveVisa(program, id, { ...r, vints: r.vints.map((v) => (v.id === last.id ? { ...v, res: 'Refused', refusedAfter: 1 } : v)), notes: e.note ? [...r.notes, { t: e.note, by: ADMIN, at: 'Just now' }] : r.notes });
        bigToast(`${name}: visa refused after approval · stays in Visa stage`, undo);
      }
      close();
    };
    return <VisaReceivedDialog key={t.n} name={name} program={program} interviewDate={last.date} onSave={save} onClose={close} />;
  }
  const cur = ask.index != null && ask.index > -1 ? rec.vints[ask.index] : undefined;
  const save = (e: VisaEntry) => {
    const r = current();
    const notes = e.note ? [...r.notes, { t: e.note, by: ADMIN, at: 'Just now' }] : r.notes;
    let vints: VisaAttempt[] = r.vints.slice();
    let saved: VisaAttempt | undefined;
    let message: string;
    if (e.result === 'Not required') {
      const blank: VisaAttempt = { id: `v${Date.now()}`, date: '', time: '', res: 'Not required' };
      if (!inVisa && cur) { saved = { ...cur, ...blank, id: cur.id, recvOn: '' }; vints = vints.map((v) => (v.id === cur.id ? saved! : v)); }
      else { saved = blank; vints.push(blank); }
      message = inVisa ? `${name}: visa not required · stays in Visa stage` : `${name}: visa entry updated · not required`;
    } else {
      const rcv = e.received;
      saved = { ...cur, id: cur?.id ?? `v${Date.now()}`, date: e.date, time: e.time, res: e.result === 'Not yet' ? '' : e.result, recvOn: rcv ? e.receivedOn : '' };
      if (cur) vints = vints.map((v) => (v.id === cur.id ? saved! : v)); else vints.push(saved);
      message = !inVisa ? `${name}: visa entry updated` : rcv ? `${name}: visa received · stays in Visa stage` : e.result === 'Approved' ? `${name}: visa approved · waiting to receive it` : e.result === 'Refused' ? `${name}: visa refused · stays in Visa stage` : `${name}: visa info saved`;
    }
    /* the result date goes on the edited attempt, else on the latest one (prototype `vResDate`) */
    const target = cur ? vints.find((v) => v.id === cur.id) : lastVisa(vints);
    if (target?.res && VISA_RESULT_SET.includes(target.res) && VISA_RESULT_SET.includes(e.result)) vints = vints.map((v) => (v.id === target.id ? { ...v, resOn: e.resultOn || visaToday() } : v));
    const open = e.result === 'Not required' && !inVisa ? r.open : true;
    bigToast(message, saveVisa(program, id, { ...r, open, vints, notes }));
    close();
  };
  return <RecordVisaDialog key={t.n} name={name} program={program} attempt={cur} newAttempt={ask.fresh ? (rec.vints.length ? rec.vints.length + 1 : 1) : undefined} inVisa={inVisa} stage={stage} onSave={save} onClose={close} />;
}
