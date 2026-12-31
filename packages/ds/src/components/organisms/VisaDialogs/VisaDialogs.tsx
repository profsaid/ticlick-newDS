import { useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Modal } from '@/components/molecules/Modal';
import { AttachField } from '@/components/organisms/InvoiceDialogs/AttachField';
import { UaGrid, UaInput, UaNote } from '@/components/organisms/AddPaymentDrawer/UaForm';
import { isFutureInterview, visaDate, visaToday, VISA_RESULT_SET, type VisaAttempt, type VisaResult } from '@/utils/visa';

/** Radio cards in two columns (prototype `radios()`, `ua-opt`). */
function OptionCards({ label, values, value, disabled = [], onPick }: { label: string; values: readonly string[]; value: string; disabled?: readonly string[]; onPick: (v: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label={label}>
      {values.map((v) => {
        const on = v === value, off = disabled.includes(v);
        return (
          <button key={v} type="button" disabled={off} title={off ? 'Available after the interview date' : undefined} aria-pressed={on} onClick={() => onPick(v)}
            className={clsx('ua-opt min-h-11 py-2 px-3 rounded-xl border text-sm text-left inline-flex items-center gap-2.5', on ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 bg-white text-grey-800', off && 'opacity-50 cursor-not-allowed')}>
            <span className={clsx('w-4 h-4 rounded-full border-2 grid place-items-center shrink-0', on ? 'border-primary-1000' : 'border-grey-400')}>{on ? <span className="w-2 h-2 rounded-full bg-primary-1000" /> : null}</span>
            <span className="leading-tight">{v}</span>
          </button>
        );
      })}
    </div>
  );
}
const Field = ({ label, error, children }: { label: ReactNode; error?: string; children: ReactNode }) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">{label}{children}{error ? <span className="text-xs font-normal text-red-600">{error}</span> : null}</label>
);
const Note = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <textarea className="w-full min-h-[72px] rounded-xl border border-primary-200 px-3 py-2.5 text-sm font-normal resize-y focus:border-primary-1000 focus:ring-1 focus:ring-primary-1000" rows={3} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
);

/** "Unlock Visa Stage?" — Back · Unlock & schedule interview · Yes, Unlock. */
export function UnlockVisaDialog({ name, onBack, onUnlock, onSchedule, inline }: { name: string; onBack: () => void; onUnlock: () => void; onSchedule: () => void; inline?: boolean }) {
  return (
    <Modal title="Unlock Visa Stage?" wide inline={inline} onClose={onBack} actions={[
      { label: 'Back', onClick: onBack },
      { label: 'Unlock & schedule interview', onClick: onSchedule },
      { label: 'Yes, Unlock', variant: 'primary', onClick: onUnlock },
    ]} className="vs-unlock">
      <p className="text-grey-700">Are you sure you want to unlock the Visa stage to <b className="font-medium">{name}</b>? The participant will see it in the app.</p>
    </Modal>
  );
}

export interface VisaEntry { date: string; time: string; result: 'Not yet' | Exclude<VisaResult, ''>; received: boolean; receivedOn: string; resultOn: string; note: string }

export interface RecordVisaDialogProps {
  name: string;
  program: string;
  /** The attempt being edited; none = a first or new one. */
  attempt?: VisaAttempt;
  /** "Record new visa attempt" with the attempt number. */
  newAttempt?: number;
  /** The record is in the Visa stage (otherwise only the entry changes). */
  inVisa: boolean;
  /** Current stage of the record. */
  stage: string;
  onSave: (entry: VisaEntry) => void;
  onClose: () => void;
  inline?: boolean;
}

/** Cultural Exchange "Record visa info" (prototype `saVisaInt`): date, time, result, received, notes. A future interview locks the results. The participant never moves stage. */
export function RecordVisaDialog({ name, program, attempt, newAttempt, inVisa, stage, onSave, onClose, inline }: RecordVisaDialogProps) {
  const [date, setDate] = useState(attempt?.date ?? '');
  const [time, setTime] = useState(attempt?.time ?? '');
  const [picked, setPicked] = useState<VisaEntry['result']>((attempt?.res || 'Not yet') as VisaEntry['result']);
  const [received, setReceived] = useState(!!attempt?.recvOn);
  const [receivedOn, setReceivedOn] = useState(attempt?.recvOn || visaToday());
  const [resultOn, setResultOn] = useState(attempt?.resOn || visaToday());
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);
  const future = isFutureInterview(date, time);
  const locked = future ? ['Approved', 'Refused', 'Administrative hold'] : [];
  const result = locked.includes(picked) ? 'Not yet' : picked;
  if (result !== picked) setPicked(result);
  const noNeed = result === 'Not required';
  const save = () => {
    if (!noNeed && (!date || !time)) { setTried(true); return; }
    onSave({ date, time, result, received: result === 'Approved' && received, receivedOn: receivedOn || visaToday(), resultOn, note: note.trim() });
  };
  const err = '!border-red-500';
  return (
    <Modal title={newAttempt ? 'Record new visa attempt' : 'Record visa info'} wide block inline={inline} onClose={onClose} actions={[{ label: 'Save', variant: 'primary', onClick: save }]}>
      <div className="flex flex-col gap-4">
        <p className="-mt-2 text-sm text-grey-600">{name} · {program}{newAttempt && newAttempt > 1 ? ` · attempt ${newAttempt}` : ''}</p>
        {noNeed ? null : (
          <UaGrid>
            <Field label="Interview date *" error={tried && !date ? 'Enter the interview date' : undefined}><UaInput type="date" className={tried && !date ? err : undefined} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
            <Field label="Interview time *" error={tried && !time ? 'Enter the interview time' : undefined}><UaInput type="time" className={tried && !time ? err : undefined} value={time} onChange={(e) => setTime(e.target.value)} /></Field>
          </UaGrid>
        )}
        <div className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">Visa result
          <OptionCards label="Visa result" values={['Not yet', 'Approved', 'Refused', 'Administrative hold', 'Not required']} value={result} disabled={locked} onPick={(v) => setPicked(v as VisaEntry['result'])} />
          {future ? <p className="text-xs text-grey-600 mt-2 font-normal">The interview is still ahead. You can record the result after the interview date.</p> : null}
          {VISA_RESULT_SET.includes(result) ? (
            <div className="mt-3">
              <label className="block text-sm font-medium text-grey-900 mb-1.5" htmlFor="vrd-in">Result date *</label>
              <input id="vrd-in" type="date" className="inp w-full" value={resultOn} max={visaToday()} aria-describedby="vrd-h" onChange={(e) => setResultOn(e.target.value)} />
              <p id="vrd-h" className="text-xs text-grey-600 mt-1 font-normal">The day the embassy gave the result. It shows under the status.</p>
            </div>
          ) : null}
        </div>
        {noNeed ? <UaNote>{inVisa ? <>The participant doesn’t need a visa for this program. They stay in <b>Visa</b> stage; move them to the next stage when you’re ready.</> : <>The student doesn’t need a visa for this program. Only this entry changes; the student stays in <b>{stage}</b> stage.</>}</UaNote> : null}
        {result === 'Approved' ? (
          <div className="rounded-xl bg-primary-50 p-3 flex flex-col gap-3">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-grey-900 cursor-pointer"><input type="checkbox" className="ck" checked={received} onChange={(e) => setReceived(e.target.checked)} />Visa received</label>
            {received ? <Field label="Received on"><UaInput type="date" value={receivedOn} onChange={(e) => setReceivedOn(e.target.value)} /></Field> : null}
            <p className="text-xs text-grey-600">{!inVisa ? `Only this entry changes; the student stays in ${stage} stage.` : received ? 'The participant stays in Visa stage. Move them to the next stage when you’re ready.' : 'Not received yet: the student stays in Visa stage until you record it.'}</p>
          </div>
        ) : null}
        {result === 'Refused' ? <UaNote>The student stays in Visa stage. Record a new attempt when they apply again.</UaNote> : null}
        <Field label="Notes (optional)"><Note value={note} onChange={setNote} placeholder="Anything about the interview or the embassy" /></Field>
      </div>
    </Modal>
  );
}

export type VisaReceivedEntry = { what: 'Visa received'; on: string; file?: string } | { what: 'Refused after approval'; note: string };

/** "Record visa received" after an approval (prototype `saVisaRecv`). */
export function VisaReceivedDialog({ name, program, interviewDate, onSave, onClose, inline }: { name: string; program: string; interviewDate: string; onSave: (e: VisaReceivedEntry) => void; onClose: () => void; inline?: boolean }) {
  const [what, setWhat] = useState('');
  const [on, setOn] = useState(visaToday());
  const [file, setFile] = useState('');
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);
  const save = () => {
    if (!what) return;
    if (what === 'Visa received') { if (!on) { setTried(true); return; } onSave({ what, on, file: file || undefined }); }
    else onSave({ what: 'Refused after approval', note: note.trim() });
  };
  return (
    <Modal title="Record visa received" wide block inline={inline} onClose={onClose} actions={[{ label: 'Save', variant: 'primary', onClick: save }]}>
      <div className="flex flex-col gap-4">
        <p className="-mt-2 text-sm text-grey-600">{name} · {program} · approved after the interview of {visaDate(interviewDate)}</p>
        <div className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">What happened? *<OptionCards label="What happened?" values={['Visa received', 'Refused after approval']} value={what} onPick={setWhat} /></div>
        {what === 'Visa received' ? (
          <div className="flex flex-col gap-4">
            <Field label="Received on *" error={tried && !on ? 'Enter the date' : undefined}><UaInput type="date" value={on} onChange={(e) => setOn(e.target.value)} /></Field>
            <div className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">Copy of the visa (optional)<AttachField label="Attach file" onChange={(f) => setFile(f?.name ?? '')} /></div>
          </div>
        ) : null}
        {what === 'Refused after approval' ? (
          <div className="flex flex-col gap-4">
            <Field label="Note (optional)"><Note value={note} onChange={setNote} placeholder="What the embassy said" /></Field>
            <UaNote>The student stays in Visa stage as Refused. Record a new attempt when they apply again.</UaNote>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

/** "Add note" of the visa section. */
export function VisaNoteDialog({ onSave, onClose, inline }: { onSave: (note: string) => void; onClose: () => void; inline?: boolean }) {
  const [v, setV] = useState('');
  return (
    <Modal title="Add note" inline={inline} onClose={onClose} actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Add note', variant: 'primary', onClick: () => { if (v.trim()) onSave(v.trim()); } }]}>
      <textarea className="inp" maxLength={500} placeholder="Anything about the interview or the embassy" aria-label="Note" value={v} onChange={(e) => setV(e.target.value)} />
    </Modal>
  );
}
