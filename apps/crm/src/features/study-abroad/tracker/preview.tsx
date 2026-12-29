/** The popup the admin gets in the Tracker for a stage action, on a sample student (prototype `actPop`, `POP`, `sample`). It is the Tracker's own popup; nothing is saved. */
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { Modal, ModalPreviewContext } from '@/components/molecules/Modal/Modal';
import { useResource, type ResourceKey } from '@crm/data';
import type { PopupPreviewProps } from '@crm/shared/wizard/popupPreview';
import { toast } from '@crm/shared/toast/toast';
import { PREVIEW } from './apply';
import { TrackerDialog, type DialogKind, type DialogState } from './dialogs';
import { prepReady, statusHex, today, type SaRec, type TrackerFile } from './model';

const DROP = ['vints', 'fl', 'flights', 'finalOn', 'finalFile', 'finalDocs', 'finalDocs2', 'enr', 'invs', 'comPlan', 'deferAns', 'stuDec', 'movedAnyway', 'wreq', '_await'];

/** Three applications of one student who waits for review, moved to the stage of the action. */
function sample(data: TrackerFile, stg: string, o: Partial<SaRec>): SaRec[] {
  const src = data.rows.filter((r) => r._await && r.of > 2).slice(0, 3);
  return (src.length ? src : data.rows.slice(0, 1)).map((r, i) => {
    const c = JSON.parse(JSON.stringify(r)) as Record<string, unknown>;
    DROP.forEach((k) => delete c[k]);
    return Object.assign(c, { id: `pv-${i}`, name: 'Omar Khaled', program: PREVIEW, stg, pst: 'Active', ss: '', prio: i + 1, of: 3 }, o) as unknown as SaRec;
  });
}

type Sample = { rows: (data: TrackerFile) => SaRec[]; kind: DialogKind; pick?: string };
function popupOf(stage: string, outcome: string): Sample | null {
  const at = (stg: string, o: Partial<SaRec> = {}) => (d: TrackerFile) => sample(d, stg, o);
  switch (stage) {
    case 'Shortlist': return { rows: at('Shortlist', { _await: 1, status: 'Preparing' }), kind: outcome === 'Rejection' ? 'rejU' : 'apU' };
    case 'Preparing': {
      const rows = (d: TrackerFile) => sample(d, 'Preparing', { status: 'Preparing', ss: 'Pending review', apS: 'Under review' } as Partial<SaRec>).slice(0, 1)
        /* the prototype finds no documents for the sample student, so nothing is missing */
        .map((r) => ({ ...r, docs: Object.fromEntries(d.docs.map((x) => [x, { s: 'Approved' }])) }));
      if (outcome === 'Rejection') return { rows, kind: 'exit' };
      return { rows, kind: 'approve' };
    }
    case 'Uni Application': return { rows: at('Uni Application', { status: 'Approved', sub: '', ref: '' } as Partial<SaRec>), kind: 'submit' };
    case 'Offer': return { rows: at('Offer', { ss: 'Waiting school decision', status: 'Submitted' }), kind: 'school', pick: outcome };
    case 'Deposit': return /by school$/.test(outcome)
      ? { rows: at('Deposit', { ss: 'Deferral requested', deferTo: 'Oct 2027', deferOn: today(-3), deferWhy: 'Visa timing' } as Partial<SaRec>), kind: 'deferral', pick: outcome }
      : { rows: at('Deposit', { ss: 'Deposit due' }), kind: 'deposit', pick: outcome };
    case 'Final Offer': return { rows: at('Final Offer', { depPaid: 1 } as Partial<SaRec>), kind: 'final' };
    case 'Visa': {
      const received = outcome === 'Visa received';
      return { rows: at('Visa', { vints: received ? [{ id: 'pv', date: today(-5), time: '10:00', res: 'Approved' }] : [] }), kind: received ? 'visaRecv' : 'visa', pick: outcome };
    }
    /* `flOf` makes up a flight for a student without one, so the prototype's sample opens filled in */
    case 'Flight': return { rows: at('Flight', { fl: { arr: { no: 'TK 1000', air: 'Istanbul Airport (IST)', date: today(20), time: '06:00' }, ret: { no: 'MS 2000', air: 'Cairo International (CAI)', date: today(110), time: '08:00' } }, flights: undefined } as Partial<SaRec>), kind: 'flight' };
    case 'Join': return { rows: at('Join'), kind: 'join' };
    default: return null;
  }
}

/* "Return" has no popup in the Tracker: it is picked in the Application status menu */
const RETURN: Array<[label: string, status: string, help: string]> = [
  ['In progress', 'In progress', 'The participant is filling it'], ['Under review', 'Under review', 'Submitted · waiting for the partner or you'],
  ['Return', 'Returned', 'Sent back to the participant to fix'], ['Approve', 'Approved', 'Final approval given'],
];
function ReturnInfo({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Return" focusIndex={0} block onClose={onClose} actions={[{ label: 'Close' , onClick: onClose }]}>
      <p className="text-sm text-grey-800">There’s no popup for this one. You pick <b className="font-medium">Return</b> from the application status menu in Preparing, and the application goes back to the student right away.</p>
      <div className="mt-4 rounded-xl border border-primary-200 overflow-hidden" aria-hidden="true">
        {RETURN.map(([l, k, help]) => (
          <div key={l} className={`px-4 py-2.5 flex items-start gap-3 ${l === 'Return' ? 'bg-primary-100' : ''}`}>
            <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: statusHex(k) }} />
            <span><span className="block text-sm font-medium text-grey-1000">{l}</span><span className="block text-xs text-grey-600">{help}</span></span>
          </div>
        ))}
      </div>
    </Modal>
  );
}

export default function StagePopupPreview({ stage, outcome, hidden, onClose }: PopupPreviewProps) {
  const { data } = useResource('sa-tracker__engineering-in-germany' as ResourceKey);
  const spec = useMemo(() => popupOf(stage, outcome), [stage, outcome]);
  const [made, setMade] = useState<{ file: TrackerFile; state: DialogState } | null>(null);
  useEffect(() => {
    if (made || !data || !spec) return;
    const src = data as unknown as TrackerFile, rows = spec.rows(src);
    const file: TrackerFile = { program: PREVIEW, docs: src.docs, hidden, rows };
    const kind = spec.kind === 'approve' && !prepReady(rows[0]!, src.docs).ok ? 'anyway' : spec.kind;
    setMade({ file, state: { kind, id: rows[0]!.id } });
  }, [data, spec, hidden, made]);

  /* the outcome of the action is picked in the popup */
  const kind = made?.state.kind;
  useEffect(() => {
    if (!spec?.pick || !kind || kind === 'schedule') return undefined;
    const t = window.setTimeout(() => {
      const b = [...document.querySelectorAll<HTMLButtonElement>('.overlay [aria-pressed]')].find((x) => (x.querySelector('.leading-tight')?.firstChild?.textContent ?? x.textContent)?.trim() === spec.pick);
      b?.click();
    }, 0);
    return () => window.clearTimeout(t);
  }, [spec, kind]);

  if (stage === 'Preparing' && outcome === 'Return') return <ReturnInfo onClose={onClose} />;
  if (!made) return null;
  const note = stage === 'Shortlist' && outcome !== 'Rejection' ? ' Shown when the student has more than one application waiting. With one, it’s approved right away.' : '';
  return (
    <ModalPreviewContext.Provider value={{
      /* dialogs that draw their icon as they open keep the note above it */
      noteFirst: ['approve', 'exit', 'rejU'].includes(made.state.kind),
      note: <div className="flex items-start gap-2 rounded-lg bg-secondary-100 text-secondary-1100 px-3 py-2 text-xs leading-snug"><span className="shrink-0 mt-px"><Icon name="v:info" size={16} /></span><span>{`Preview with sample data. Nothing is saved.${note}`}</span></div>,
      onAct: (label) => {
        if (outcome === 'Interview Requested' && label.startsWith('Continue')) { setMade({ file: made.file, state: { kind: 'schedule', id: made.state.id } }); return; }
        toast('This is a preview. Nothing is saved.');
      },
    }}>
      <TrackerDialog key={made.state.kind} program={PREVIEW} file={made.file} state={made.state} onClose={onClose} onState={(s) => setMade({ file: made.file, state: s })} onUndoMove={() => undefined} />
    </ModalPreviewContext.Provider>
  );
}
