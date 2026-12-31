/** The Tracker's stage dialogs (prototype `saStep` / `uaMenu` actions): what each asks, what it changes and the toast it leaves. */
import { MoneyInput } from '@/components/molecules/MoneyInput';
import { MonthPicker } from '@/components/molecules/MonthPicker';
import { useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { type ModalAction } from '@/components/molecules/Modal';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { ExitRefund, type ExitRefundChoice } from '@/components/molecules/ExitRefund';
import { AttachField } from '@/components/organisms/InvoiceDialogs';
import { UaField, UaGrid, UaInput, UaNote, UaOptions, UaTextarea } from '@/components/organisms/AddPaymentDrawer/UaForm';
import { ScheduleAppointmentDrawer } from '@/components/organisms/ScheduleAppointmentDrawer';
import { allPayments, ledgerMoney, refunded } from '@/utils/ledger';
import { addSaRecord, afterExit, canRefund, ledgerOf, useLedger } from '@crm/shared/ledger/store';
import { toast } from '@crm/shared/toast/toast';
import { apply } from './apply';
import { Shell } from '@crm/shared/status/MoveShell';
import { ApproveStart, RejectApplication } from './shortlist';
import { AddPayment, CreateInvoice, EditPayment, MarkPaid, VoidInvoice } from './invoices';
import { change, stageToast } from './store';
import {
  AP_HEX, apStatus, date, docLabel, lastVisaTry, money, nextOf, planText, prepReady, stageName, today, visaState, hasCom,
  type SaRec, type TrackerFile, type VisaTry,
} from './model';

export type DialogKind = 'approve' | 'anyway' | 'submit' | 'school' | 'schedule' | 'deposit' | 'deferral' | 'final' | 'flight' | 'visa' | 'visaRecv' | 'join' | 'exit' | 'wReject' | 'undo' | 'priority' | 'done' | 'invoice' | 'pay' | 'editPay' | 'void' | 'paid' | 'apU' | 'rejU';
export interface DialogState { kind: DialogKind; id: string; reason?: string; to?: string; undo?: () => SaRec; init?: Record<string, unknown>;
  /** Invoice number and payment index (commission log). */
  inv?: string; index?: number }

interface Props { program: string; file: TrackerFile; state: DialogState; onClose: () => void; onState: (s: DialogState) => void }

/* ---------- pieces */
const Sub = ({ children }: { children: ReactNode }) => <p className="-mt-2 text-sm text-grey-600">{children}</p>;
const Body = ({ children }: { children: ReactNode }) => <div className="flex flex-col gap-4">{children}</div>;

/** A dialog with its animated icon on top (main action moves, exits or goes back): sound when it shows; on confirm it pops, sounds, and the dialog closes after it. */
/** A full-width primary button; when it moves the record it reads "Confirm and move to › X". */
const primary = (label: string, onClick: () => boolean | void, disabled?: boolean): ModalAction => ({ label, variant: 'primary', onClick: onClick as () => void, disabled, saves: true });
const moveH = (to: string, onClick: () => boolean | void, disabled?: boolean): ModalAction => ({ ...primary(`Confirm and move to ${stageName(to)}`, onClick, disabled), content: <><span>Confirm and move to</span><Icon name="v:chevR" size={16} /><span>{stageName(to)}</span></> });
const exitBtn = (onClick: () => boolean | void, disabled?: boolean, label = 'Confirm and mark as exit'): ModalAction => ({ label, className: disabled ? 'opacity-50 cursor-not-allowed' : undefined, variant: 'danger', onClick: onClick as () => void, disabled, saves: true, content: <><Icon name="vx:logout" size={18} /><span>{label}</span></> });
const cancel: ModalAction = { label: 'Cancel', variant: 'white' };

/** Choice cards with a radio dot (`ua-opt`), two columns, or one with a description on the right. */
function Radios({ values, value, onPick, cols = 2, disabled }: { values: Array<[string, string?, string?]>; value: string; onPick: (v: string) => void; cols?: 1 | 2; disabled?: string[] }) {
  return (
    <div className={clsx('grid gap-2', cols === 2 ? 'grid-cols-2' : 'grid-cols-1')} role="radiogroup">
      {values.map(([v, label, desc]) => {
        const on = v === value, off = disabled?.includes(v);
        return (
          <button key={v} type="button" aria-pressed={on} disabled={off} className={clsx('ua-opt min-h-11 py-2 px-3 rounded-xl border text-sm text-left inline-flex items-center gap-2.5', on ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 bg-white text-grey-800', off && 'opacity-50 cursor-not-allowed')} onClick={() => onPick(v)}>
            <span className={clsx('w-4 h-4 rounded-full border-2 grid place-items-center shrink-0', on ? 'border-primary-1000' : 'border-grey-400')}>{on ? <span className="w-2 h-2 rounded-full bg-primary-1000" /> : null}</span>
            <span className="leading-tight">{label ?? v}</span>
            {desc ? <span className="ml-auto text-xs font-normal text-grey-600">{desc}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
/** Prototype `uaReq`: Confirm marks each empty required field red and writes the reason under it; the mark stays until the next Confirm. */
function useReq() {
  const [errs, setErrs] = useState<Record<string, string>>({});
  return {
    req: (list: [key: string, value: unknown, message: string][]) => { const n: Record<string, string> = {}; list.forEach(([k, v, m]) => { if (!v) n[k] = m; }); setErrs(n); return !Object.keys(n).length; },
    bad: (k: string, v: unknown) => { if (v) delete errs[k]; /* typing a value takes the mark away for good */ return errs[k] ? '!border-red-500' : undefined; },
    msg: (k: string) => (errs[k] ? <span className="ua-err text-xs font-normal text-red-600">{errs[k]}</span> : null),
  };
}
const Label = ({ label, children }: { label: ReactNode; children: ReactNode }) => <div className="flex flex-col gap-1.5 text-sm font-medium text-grey-900"><span>{label}</span>{children}</div>;
const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="flex items-center gap-2.5 text-sm text-grey-900"><input type="checkbox" className="ck shrink-0" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>
);
/** "Attach …": a real file field (pick or drop); the dialog keeps the file's name. */
const Attach = ({ text, onPick, disabled }: { text: string; onPick: (name: string) => void; disabled?: boolean }) => <AttachField label={text} disabled={disabled} onChange={(f) => onPick(f?.name ?? '')} />;
function Select({ label, value, options, onPick, search }: { label: string; value: string; options: string[]; onPick: (v: string) => void; search?: boolean }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button type="button" className="h-11 px-3 rounded-xl border border-primary-200 bg-white text-left text-sm text-grey-1000 inline-flex items-center justify-between gap-2 hover:border-primary-1000" aria-haspopup="listbox" aria-label={label} onClick={(e) => setAnchor(e.currentTarget)}>
        <span className="truncate">{value}</span><Icon name="v:chevD" size={16} color="var(--c-grey-700)" />
      </button>
      {anchor ? <DropdownMenu anchor={anchor} open fit items={options} current={value} search={search} field={label} onClose={() => setAnchor(null)} onPick={(v) => { setAnchor(null); onPick(v); }} /> : null}
    </>
  );
}

const todayIso = () => today(0);

/* ---------- dialogs */
function Approve({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const mine = file.rows.filter((x) => x.name === r.name && x.pst === 'Active' && x.stg === 'Preparing' && prepReady(x, file.docs).ok);
  const [ids, setIds] = useState(mine.map((x) => x.id));
  const next = nextOf(r, file.hidden)!;
  const run = () => {
    const picked = mine.filter((x) => ids.includes(x.id));
    const before = picked.map((x) => ({ ...x }));
    const undos = picked.map((x) => change(program, x.id, { stg: nextOf(x, file.hidden)!, ss: '', status: 'Approved', detail: 'Ready to submit', upd: 'Just now' }));
    stageToast(program, picked.length > 1 ? `${r.name}: ${picked.length} applications approved → ${stageName(next)} stage` : `${r.name}: approved → ${stageName(next)} stage`, () => undos.reverse().forEach((u) => u()), before);
  };
  const label = ids.length > 1 ? `Approve and move ${ids.length} applications` : 'Approve and move';
  return (
    <Shell title="Approve and move" icon="m" block onClose={onClose} actions={[ids.length > 1 ? primary(label, run) : { ...moveH(next, run, !ids.length), label: 'Confirm and move' }]}>
      <Body>
        <p className="text-sm text-grey-600">{`${r.name} · the application and all ${file.docs.length} required documents are approved.`}</p>
        <div className="flex flex-col gap-2">
          {mine.map((x) => (
            <label key={x.id} className="flex items-center gap-3 min-h-14 px-3 py-2 rounded-xl border border-primary-200 cursor-pointer hover:bg-primary-50 has-[:checked]:border-primary-1000 has-[:checked]:bg-primary-100">
              <input type="checkbox" className="ck shrink-0" checked={ids.includes(x.id)} onChange={(e) => setIds(e.target.checked ? [...ids, x.id] : ids.filter((i) => i !== x.id))} />
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-grey-1000 truncate">{x.major}</span><span className="block text-xs text-grey-600 truncate">{x.school}</span></span>
              <span className="text-xs text-grey-600 shrink-0">{`Priority ${x.prio}`}</span>
            </label>
          ))}
        </div>
        <UaNote>Checked applications move to <b>{stageName(next)}</b> stage, ready to submit to the school.</UaNote>
      </Body>
    </Shell>
  );
}

const DOC_HEX: Record<string, string> = { Approved: '#057A55', Pending: '#C27803', Rejected: '#E02424' };
function Anyway({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const k = prepReady(r, file.docs), next = nextOf(r, file.hidden)!;
  const items: Array<[string, string, string]> = [
    ...(k.app ? [] : [['Application', `${apStatus(r)} · ${r.appPct ?? 0}% answered`, AP_HEX[apStatus(r)] ?? '#5B31AA'] as [string, string, string]]),
    ...k.miss.map((d): [string, string, string] => { const s = docLabel(r.docs?.[d]?.s); return [d, s, DOC_HEX[s] ?? '#6B7280']; }),
  ];
  const n = items.length;
  return (
    <Shell title="Move anyway?" icon="m" onClose={onClose} actions={[{ label: 'Back', className: 'flex-1 justify-center !bg-primary-100 !text-primary-1000 !border-primary-100' }, { ...primary('Move anyway', () => apply(program, r, { stg: next, ss: '', status: 'Approved', detail: 'Moved without approving everything', movedAnyway: items.map((x) => x[0]), upd: 'Just now' }, `${r.name}: moved to ${stageName(next)} stage without ${n} item${n > 1 ? 's' : ''}`)), className: 'flex-1 justify-center' }]}>
      <Body>
        <p className="text-sm text-grey-600">{`${r.name} · ${r.major} · ${r.school}`}</p>
        <UaNote>{`${n} item${n > 1 ? 's are' : ' is'} not approved yet. If you move anyway, the application goes to `}<b>{stageName(next)}</b>{` stage without ${n > 1 ? 'them' : 'it'}.`}</UaNote>
        <div className="rounded-xl border border-primary-200 divide-y divide-primary-100">
          {items.map(([name, s, c]) => <div key={name} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"><span className="text-grey-1000 font-medium min-w-0 truncate">{name}</span><span className="inline-flex items-center gap-1.5 font-medium shrink-0" style={{ color: c }}><span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />{s}</span></div>)}
        </div>
      </Body>
    </Shell>
  );
}

const CHANNELS = ['Direct', 'ApplyBoard', 'Edvoy', 'Other'];
function Submit({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const next = nextOf(r, file.hidden)!;
  const [ch, setCh] = useState(CHANNELS.includes(r.ch) ? r.ch : r.ch ? 'Other' : 'Direct');
  const [other, setOther] = useState(CHANNELS.includes(r.ch) ? '' : r.ch);
  const [so, setSo] = useState(todayIso()), [ref, setRef] = useState(r.ref || ''), [re, setRe] = useState('');
  const [fee, setFee] = useState(String(r.fee || '').replace(/[^\d.]/g, '')), [cur, setCur] = useState(String(r.fee || '').match(/^[^\d\s]+/)?.[0] || r.cur || '$'), [paid, setPaid] = useState('Not paid yet'), [proof, setProof] = useState('');
  const { req, bad, msg } = useReq();
  const run = () => {
    if (!req([['so', so, 'Enter the submission date']])) return false;
    const channel = ch === 'Other' ? other.trim() : ch;
    if (!channel) { toast('Enter channel name'); return false; }
    apply(program, r, { ss: 'Waiting school decision', status: 'Submitted', detail: 'Submitted to the school', stg: next, sub: so, ch: channel, ref, respBy: re, ...(re ? { next: re, nextT: 'Expected response' } : null), fee: +fee > 0 ? cur + Math.round(+fee).toLocaleString('en-US') : '', feeSt: +fee > 0 ? paid : '', subFile: proof, upd: 'Just now' }, `${r.name}: submitted to ${r.school} → ${stageName(next)} stage`);
    return true;
  };
  return (
    <Shell title="Mark as submitted" icon="m" block onClose={onClose} actions={[moveH(next, run)]}>
      <Body>
        <Sub>{`${r.name} · ${r.major} · ${r.school}`}</Sub>
        <Label label="Submission channel">
          <Select label="Submission channel" value={ch} options={CHANNELS} search onPick={setCh} />
          {ch === 'Other' ? <div className="flex flex-col gap-1.5 mt-1"><span className="text-sm font-medium text-grey-900">Channel name <span className="text-red-600">*</span></span><input className="inp !h-11 !text-sm" value={other} placeholder="Enter channel name" aria-label="Channel name" onChange={(e) => setOther(e.target.value)} /></div> : null}
        </Label>
        <UaGrid>
          <UaField label="Submitted on *"><UaInput className={bad('so', so)} type="date" value={so} onChange={(e) => setSo(e.target.value)} />{msg('so')}</UaField>
          <UaField label="School reference number"><UaInput value={ref} placeholder="e.g. REF-30417" onChange={(e) => setRef(e.target.value)} /></UaField>
        </UaGrid>
        <UaGrid>
          <UaField label="Application deadline"><UaInput value={r.appDl ? date(r.appDl) : ''} disabled /></UaField>
          <UaField label="Response expected (optional)"><UaInput type="date" value={re} onChange={(e) => setRe(e.target.value)} /></UaField>
        </UaGrid>
        <Label label="Application fee">
          <MoneyInput label="Application fee" value={fee} onChange={setFee} currency={cur} onCurrency={setCur} />
        </Label>
        {+fee > 0 ? <Label label="Who paid? *"><Radios values={[['Paid by student'], ['Paid by agency'], ['Not paid yet'], ['Waived']]} value={paid} onPick={setPaid} /></Label> : null}
        <Label label="Proof of submission (optional)"><Attach text="Attach file" onPick={setProof} /></Label>
        <UaNote>After saving, the application moves to <b>{stageName(next)}</b> stage as <b>Waiting school decision</b>. If you pick a response date, the table shows it as the next deadline.</UaNote>
      </Body>
    </Shell>
  );
}

const REJECT_WHY = ['Grades below requirement', 'English below requirement', 'Program is full', 'Documents incomplete', 'Applied too late', 'No reason given'];
function School({ program, file, r, onClose, onState }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void; onState: (s: DialogState) => void }) {
  const next = nextOf(r, file.hidden)!;
  const noDep = file.hidden.includes('Deposit');
  const [sd, setSd] = useState(r.ss === 'Waitlisted' ? 'Waitlisted' : r.ss === 'Interview requested' ? 'Interview requested' : r.ss === 'More info requested' ? 'More information requested' : '');
  const [type, setType] = useState('Conditional'), [by, setBy] = useState(''), [amt, setAmt] = useState(String(r.depAmt || '').replace(/[^\d.]/g, '')), [letter, setLetter] = useState('');
  const [cur, setCur] = useState(r.cur || '$');
  const [wd, setWd] = useState(r.waitDate ?? ''), [ask, setAsk] = useState(r.infoAsk ?? ''), [due, setDue] = useState(r.infoDue ?? '');
  const [why, setWhy] = useState(''), [note, setNote] = useState(''), [, setRej] = useState('');
  const { req, bad, msg } = useReq();
  const run = () => {
    if (!sd) { toast('Choose what the school said'); return false; }
    if (sd === 'Offer') {
      apply(program, r, { status: 'Offer accepted', detail: 'Offer received', offer: type, acceptBy: by, depAmt: amt ? money({ ...r, cur }, Math.round(+amt)) : '', ...(amt ? { dep: +amt } : null), offerFile: letter, offerOn: todayIso(), stg: next, ss: next === 'Deposit' ? 'Deposit due' : '', upd: 'Just now' }, `${r.name}: offer from ${r.school} → ${stageName(next)} stage`);
    } else if (sd === 'Rejected') {
      if (!why) { toast('Pick the reason the school gave'); return false; }
      apply(program, r, { pst: 'Exited', xr: 'Rejected by school', xs: 'Offer', xn: [why, note].filter(Boolean).join(' · '), status: 'Closed', detail: 'Rejected by school', closedOn: todayIso(), closedBy: 'You', ss: '', rejWhy: why, upd: 'Just now' }, `${r.name}: rejected by ${r.school} → Exited`);
    } else if (sd === 'Interview requested') {
      onState({ kind: 'schedule', id: r.id });
      return false;
    } else {
      if (sd === 'More information requested' && !req([['ia', ask.trim(), 'Write what the school asked for']])) return false;
      const ss = sd === 'Waitlisted' ? 'Waitlisted' : 'More info requested';
      apply(program, r, sd === 'Waitlisted' ? { ss, detail: ss, waitDate: wd, upd: 'Just now' } : { ss, detail: ss, infoAsk: ask.trim(), infoDue: due, upd: 'Just now' }, `${r.name}: ${ss}`);
    }
    return true;
  };
  const exit = sd === 'Rejected', moves = sd === 'Offer' || exit;
  const action = sd === 'Offer' ? moveH(next, run) : exit ? exitBtn(run, !why) : sd === 'Interview requested' ? { ...primary('Continue to schedule', run), content: <><span>Continue to schedule</span><Icon name="v:chevR" size={16} /></> } : primary('Save decision', run, !sd);
  return (
    <Shell title="Record school decision" icon={moves ? (exit ? 'r' : 'm') : null} block onClose={onClose} actions={[action]}>
      <Body>
        <Sub>{`${r.name} · ${r.major} · ${r.school}`}</Sub>
        <Label label="What did the school say? *">
          <Radios value={sd} onPick={setSd} values={[['Offer', 'Accepted'], ['Rejected'], ['Waitlisted', 'Waitlist'], ['Interview requested', 'Interview Requested'], ['More information requested', 'More Info Requested']]} />
        </Label>
        {sd === 'Offer' ? <>
          <Label label="Offer type"><Radios value={type} onPick={setType} values={[['Conditional'], ['Unconditional']]} /></Label>
          {noDep ? <UaField label="Student must accept by"><UaInput type="date" value={by} onChange={(e) => setBy(e.target.value)} /></UaField> : (
            <UaGrid>
              <UaField label="Student must accept by"><UaInput type="date" value={by} onChange={(e) => setBy(e.target.value)} /></UaField>
              <Label label="Deposit amount"><MoneyInput label="Deposit amount" value={amt} onChange={setAmt} currency={cur} onCurrency={setCur} /></Label>
            </UaGrid>
          )}
          <Label label="Offer letter (optional)"><Attach text="Attach file" onPick={setLetter} /></Label>
          <UaNote>{noDep ? <>After saving, the application moves to <b>{stageName(next)}</b> stage. Record there whether the student accepts, declines or asks to defer, then the final offer.</> : <>After saving, the application moves to <b>{stageName(next)}</b> stage, where the student accepts or declines.</>}</UaNote>
        </> : null}
        {sd === 'Waitlisted' ? <>
          <UaField label="Review date (optional)"><UaInput type="date" value={wd} onChange={(e) => setWd(e.target.value)} /></UaField>
          <UaNote>After saving, it stays in Initial Offer stage and shows Waitlisted. Record the school’s new answer any time.</UaNote>
        </> : null}
        {sd === 'Interview requested' ? <>
          {r.intAt ? <div className="text-sm text-grey-700">Current interview: <b className="text-grey-1000">{r.intAt.replace('T', ' · ')}</b></div> : null}
          <UaNote>Next, schedule the interview in Schedule Appointment (online or onsite, date, time, timezone, link or location, interviewer). The application stays in Initial Offer stage with the status Interview Requested.</UaNote>
        </> : null}
        {sd === 'More information requested' ? <>
          <UaField label="What did the school ask for? *"><UaTextarea rows={4} className={clsx(bad('ia', ask.trim()), 'w-full min-h-[96px] rounded-xl border border-primary-200 px-3 py-2.5 text-sm font-normal resize-y')} value={ask} placeholder="For example final transcript" onChange={(e) => setAsk(e.target.value)} />{msg('ia')}</UaField>
          <UaField label="Due date"><UaInput type="date" value={due} onChange={(e) => setDue(e.target.value)} /></UaField>
          <UaNote>After saving, it stays in Initial Offer stage. The student gets a document request with your due date.</UaNote>
        </> : null}
        {exit ? <>
          <Label label="Reason the school gave *"><Radios value={why} onPick={setWhy} values={REJECT_WHY.map((x) => [x])} /></Label>
          <UaField label="Note"><UaInput value={note} placeholder="Anything the school wrote" onChange={(e) => setNote(e.target.value)} /></UaField>
          <Label label="Rejection letter (optional)"><Attach text="Attach file" onPick={setRej} /></Label>
          <UaNote>After saving, the application moves to <b>Exited · Rejected by school</b> with the reason you picked.</UaNote>
        </> : null}
      </Body>
    </Shell>
  );
}

function Schedule({ program, r, edit, onClose }: { program: string; r: SaRec; edit?: boolean; onClose: () => void }) {
  return (
    <ScheduleAppointmentDrawer title={edit ? 'Edit interview' : 'Schedule Appointment'} submitLabel={edit ? 'Save changes' : 'Schedule interview'} onToast={toast} onClose={onClose}
      values={{ title: `Interview with ${r.school}`, desc: `${r.major} · ${r.school}`, ...(edit ? r.intAppt : null), ...(edit && r.intAt ? { date: r.intAt.slice(0, 10), time: r.intAt.slice(11, 16) } : null) } as never}
      onSubmit={(v) => {
        const a = v as unknown as { date: string; time: string };
        onClose();
        apply(program, r, { ss: 'Interview requested', detail: 'Interview requested', intAt: `${a.date}T${a.time}`, intAppt: v as unknown as Record<string, unknown>, next: a.date, nextT: 'Interview', upd: 'Just now' }, edit ? `${r.name}: interview updated · ${date(a.date)}` : `${r.name}: interview with ${r.school} scheduled · ${date(a.date)}`);
      }} />
  );
}
function Deposit({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const next = nextOf(r, file.hidden)!;
  const final = r.stg === 'Final Offer';
  const [sd, setSd] = useState('');
  const [cur, setCur] = useState(r.cur || '$');
  const [amt, setAmt] = useState(String(r.depAmt || r.dep || '').replace(/[^\d.]/g, '')), [on, setOn] = useState(todayIso()), [nr, setNr] = useState(false), [rcp, setRcp] = useState(''), [uni, setUni] = useState(false);
  const [why, setWhy] = useState(''), [to, setTo] = useState(''), [toErr, setToErr] = useState(''), [reason, setReason] = useState('');
  const informed = uni ? { uniInf: todayIso() } : null;
  const { req, bad, msg } = useReq();
  const run = () => {
    if (!sd) { toast('Choose what the student decided'); return false; }
    if (sd === 'Accepts') {
      if (final) { apply(program, r, { stuDec: 'Accepts', ss: '', ...informed, upd: 'Just now' }, `${r.name}: accepted the offer · record the final offer next`); return true; }
      if (nr) { apply(program, r, { stuDec: 'Accepts', depNR: 1, status: 'Confirmed', detail: 'No deposit required', stg: next, ss: '', ...informed, upd: 'Just now' }, `${r.name}: no deposit required → ${stageName(next)} stage`); return true; }
      if (!req([['amt', amt, 'Enter the amount'], ['on', on, 'Enter the payment date']])) return false;
      apply(program, r, { stuDec: 'Accepts', depAmt: money({ ...r, cur }, Math.round(+amt)), depPaid: +amt, depOn: on, depFile: rcp, status: 'Confirmed', detail: 'Deposit paid', stg: next, ss: '', ...informed, upd: 'Just now' }, `${r.name}: deposit recorded → ${stageName(next)} stage`);
    } else if (sd === 'Declines') {
      apply(program, r, { pst: 'Exited', xr: 'Withdrawn by student', xs: r.stg, xn: why, status: 'Closed', detail: 'Declined by student', stuDec: 'Declines', closedOn: todayIso(), closedBy: 'You', ss: '', ...informed, upd: 'Just now' }, `${r.name}: declined → Exited`);
    } else {
      if (!to) { setToErr('Pick the month and year'); return false; }
      apply(program, r, { ss: 'Deferral requested', deferTo: to, deferOn: todayIso(), deferWhy: reason, deferAns: '', stuDec: 'Asks to defer', ...informed, upd: 'Just now' }, `${r.name}: asked to defer to ${to} · waiting for ${r.school}`);
    }
    return true;
  };
  const stageB = <b>{stageName(r.stg)}</b>;
  const action = sd === 'Declines' ? exitBtn(run) : sd === 'Accepts' && !final ? moveH(next, run) : primary('Save decision', run, !sd);
  return (
    <Shell title="Record student decision" icon={sd === 'Declines' ? 'r' : sd === 'Accepts' && !final ? 'm' : null} block onClose={onClose} actions={[action]}>
      <Body>
        <Sub>{`${r.name} · ${r.major} · ${r.school}`}</Sub>
        <Label label="What did the student decide? *">
          <Radios cols={1} value={sd} onPick={setSd} values={[['Accepts', 'Accepts', final ? 'Accepts the offer' : 'Pays the deposit'], ['Declines', 'Declines', 'Closes the application'], ['Asks to defer', 'Asks to defer', 'A later intake']]} />
        </Label>
        {sd === 'Accepts' && !final ? <>
          <UaGrid>
            <Label label="Deposit amount *"><div className={bad('amt', amt) && '[&_input]:!border-red-500'}><MoneyInput label="Deposit amount" value={amt} onChange={setAmt} currency={cur} onCurrency={setCur} disabled={nr} /></div>{msg('amt')}</Label>
            <UaField label="Paid on *"><UaInput className={bad('on', on)} type="date" value={on} disabled={nr} onChange={(e) => setOn(e.target.value)} />{msg('on')}</UaField>
          </UaGrid>
          <Check label="Deposit not required" checked={nr} onChange={setNr} />
          <Label label="Receipt (optional)"><Attach text="Attach receipt" disabled={nr} onPick={setRcp} /></Label>
          <Check label="University informed" checked={uni} onChange={setUni} />
          <UaNote>{nr ? <>No deposit for this application. After saving, the application moves to <b>{stageName(next)}</b> stage.</> : <>After saving, the deposit is sent to the school and the application moves to <b>{stageName(next)}</b> stage.</>}</UaNote>
        </> : null}
        {sd === 'Accepts' && final ? <>
          <Check label="University informed" checked={uni} onChange={setUni} />
          <UaNote>After saving, the application stays in <b>Final Offer</b> stage. Next, record the final offer.</UaNote>
        </> : null}
        {sd === 'Declines' ? <>
          <UaField label="Note (optional)"><UaTextarea value={why} placeholder="Why the student declined" onChange={(e) => setWhy(e.target.value)} /></UaField>
          <Check label="University informed" checked={uni} onChange={setUni} />
          <UaNote>After saving, the application moves to <b>Exited · Withdrawn by student</b>.</UaNote>
        </> : null}
        {sd === 'Asks to defer' ? <>
          <Label label="Which intake does the student want instead? *"><MonthPicker value={to} onChange={(v) => { setTo(v); setToErr(''); }} current={r.intake} error={toErr} /></Label>
          <UaField label="Reason (optional)"><UaInput value={reason} placeholder="For example visa timing or funding" onChange={(e) => setReason(e.target.value)} /></UaField>
          <Check label="University informed" checked={uni} onChange={setUni} />
          <UaNote>The application stays in {stageB} stage as <b>Deferral requested</b> until the school answers. If the school approves, it moves to <b>Preparing</b> stage with the new intake.</UaNote>
        </> : null}
      </Body>
    </Shell>
  );
}

function Deferral({ program, r, onClose }: { program: string; r: SaRec; onClose: () => void }) {
  const [da, setDa] = useState(''), [nab, setNab] = useState(''), [mail, setMail] = useState('');
  const run = () => {
    if (!da) { toast('Choose what the school said'); return false; }
    if (da === 'Approved by school') apply(program, r, { deferAns: da, intake: r.deferTo!, was: r.intake, stg: 'Preparing', ss: 'In progress', status: 'Preparing', detail: 'Collecting documents', stuDec: '', acceptBy: nab, deferFile: mail, upd: 'Just now' }, `${r.name}: deferral approved — intake ${r.deferTo} → Preparing`);
    else apply(program, r, { deferAns: da, ss: r.stg === 'Deposit' ? 'Deposit due' : '', stuDec: '', deferFile: mail, upd: 'Just now' }, `${r.name}: deferral ${da === 'Rejected by school' ? 'rejected by the school' : 'cancelled by the student'} · stays in ${stageName(r.stg)} stage`);
    return true;
  };
  const ok = da === 'Approved by school';
  return (
    <Shell title="Record deferral answer" icon={ok ? 'm' : null} block onClose={onClose} actions={[ok ? moveH('Preparing', run) : primary('Save answer', run, !da)]}>
      <Body>
        <Sub>{`${r.name} · ${r.major} · ${r.school}`}</Sub>
        <UaGrid><UaField label="Asked to move to"><UaInput value={r.deferTo ?? ''} disabled /></UaField><UaField label="Current intake"><UaInput value={r.intake} disabled /></UaField></UaGrid>
        <UaGrid><UaField label="Requested on"><UaInput value={r.deferOn ? date(r.deferOn) : ''} disabled /></UaField><UaField label="Reason"><UaInput value={r.deferWhy ?? ''} disabled /></UaField></UaGrid>
        <Label label="What did the school say? *"><Radios value={da} onPick={setDa} values={[['Approved by school'], ['Rejected by school'], ['Student cancelled it']]} /></Label>
        {ok ? <UaField label="New deadline to accept the offer (optional)"><UaInput type="date" value={nab} onChange={(e) => setNab(e.target.value)} /></UaField> : null}
        <Label label="School email or updated offer letter (optional)"><Attach text="Attach file" onPick={setMail} /></Label>
        <UaNote>{!da ? 'Pick the school’s answer.' : ok ? <>The intake changes to <b>{r.deferTo}</b> and the old intake ({r.intake}) stays in the history. The application moves to <b>Preparing</b> stage for the new intake.</>
          : r.stg === 'Final Offer' ? <>The intake stays <b>{r.intake}</b>. The application stays in <b>Final Offer</b> stage: record whether the student accepts or declines the offer.</>
          : <>The intake stays <b>{r.intake}</b>. The application stays in <b>Student Decision</b> stage: the student pays the deposit, or exits the program.</>}</UaNote>
      </Body>
    </Shell>
  );
}

const DOC_TYPES = ['Letter of acceptance', 'CAS (UK)', 'I-20 (USA)', 'CoE (Australia)', 'Other'];
const DOC_NO: Record<string, string> = { 'CAS (UK)': 'CAS number', 'I-20 (USA)': 'SEVIS ID', 'CoE (Australia)': 'CoE number' };
function Final({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const next = nextOf(r, file.hidden)!;
  const [on, setOn] = useState(todayIso());
  const [docs, setDocs] = useState([{ k: 0, type: DOC_TYPES[0], no: '', on: '', file: '' }]);
  const set = (i: number, p: Partial<(typeof docs)[number]>) => setDocs(docs.map((d, k) => (k === i ? { ...d, ...p } : d)));
  const { req, bad, msg } = useReq();
  const run = () => {
    if (!req([['on', on, 'Enter the date']])) return false;
    const d = docs[0];
    apply(program, r, { ss: '', finalOn: on, finalFile: d?.file ?? '', finalDocs2: docs, doc: d?.type ?? '', docNo: d?.no ?? '', docOn: d?.on ?? '', docFile: d?.file ?? '', detail: 'Final offer received', stg: next, upd: 'Just now' }, `${r.name}: final offer recorded → ${stageName(next)} stage`);
    return true;
  };
  return (
    <Shell title="Record final offer" icon="m" block onClose={onClose} actions={[moveH(next, run)]}>
      <Body>
        <Sub>{`${r.name} · ${r.major} · ${r.school}`}<br />{`${({ DE: 'Germany', UK: 'United Kingdom', HU: 'Hungary', IT: 'Italy', NL: 'Netherlands', FR: 'France', IE: 'Ireland', ES: 'Spain' } as Record<string, string>)[r.cc] ?? r.cc} · Starts ${r.intake}`}</Sub>
        <UaField label="Final approval on *"><UaInput className={bad('on', on)} type="date" value={on} onChange={(e) => setOn(e.target.value)} />{msg('on')}</UaField>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-grey-1000">Documents from the school <span className="font-normal text-grey-600">(optional)</span></span>
          {docs.map((d, i) => (
            <div key={d.k} className="flex flex-col gap-3 rounded-xl bg-primary-50 p-3 font-normal [&_button.border-dashed]:bg-white">
              <div className="flex items-center gap-2">
                <span className="flex-1 flex flex-col"><Select label="Document type" value={d.type} options={DOC_TYPES} onPick={(v) => set(i, { type: v })} /></span>
                <button type="button" className="iconbtn !w-10 !h-10 !rounded-xl shrink-0" aria-label="Remove document" onClick={() => setDocs(docs.filter((_, k) => k !== i))}><Icon name="v:trash" size={16} /></button>
              </div>
              <UaGrid>
                {DOC_NO[d.type] ? <UaField label={DOC_NO[d.type]}><UaInput value={d.no} onChange={(e) => set(i, { no: e.target.value })} /></UaField> : null}
                <div className={clsx(!DOC_NO[d.type] && 'col-span-2')}><UaField label="Issued on"><UaInput type="date" value={d.on} onChange={(e) => set(i, { on: e.target.value })} /></UaField></div>
              </UaGrid>
              <Attach text="Attach the document" onPick={(v) => set(i, { file: v })} />
            </div>
          ))}
          <button type="button" className="h-10 self-start px-1 inline-flex items-center gap-2 text-sm font-medium text-primary-1000 hover:underline" onClick={() => setDocs([...docs, { k: Math.max(0, ...docs.map((d) => d.k)) + 1, type: DOC_TYPES[0], no: '', on: '', file: '' }])}><Icon name="v:add" size={16} />Add another document</button>
          </div>
        <p className="text-xs text-grey-600">Shown to the student in the portal.</p>
      </Body>
    </Shell>
  );
}

/** Prototype `FL_TAKEOFF` / `FL_LANDING` (the landing plane is mirrored in the flight dialog). */
const PlaneSvg = ({ landing }: { landing?: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={landing ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M2.5 21.5h19" />
    <path d={landing ? 'M3.3 9.2 4.6 5.6l1.6.45.95 3.05 3.6 1-1.9-7.2 1.95.55 3.95 7.7 4.35 1.2c1.12.3 1.78 1.45 1.48 2.56-.13.5-.65.8-1.15.66L4.1 11.06a1.5 1.5 0 0 1-.8-1.86Z' : 'M6.4 17.1 4.1 16.8l-1.9-3.7 1.05-.5a1.9 1.9 0 0 1 1.7 0l.18.1a1.9 1.9 0 0 0 1.7 0l1.5-.75L5.4 6.2l.9-.45a1.9 1.9 0 0 1 2 .2l3.85 2.9a1.9 1.9 0 0 0 2 .18l4-1.98a2.3 2.3 0 0 1 1.66-.16l.9.27c.83.25 1.24 1.18.85 1.95l-.36.72c-.22.44-.58.8-1.03 1.03L7.57 16.92a1.9 1.9 0 0 1-1.17.18Z'} />
  </svg>
);

function FlightAdd({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const next = nextOf(r, file.hidden)!;
  const has = r.flights ?? r.fl;
  const [a, setA] = useState({ no: has?.arr?.no ?? '', air: has?.arr?.air ?? '', date: has?.arr?.date ?? '', time: has?.arr?.time ?? '' });
  const [ret, setRet] = useState(!!has?.ret);
  const [b, setB] = useState({ no: has?.ret?.no ?? '', air: has?.ret?.air ?? '', date: has?.ret?.date ?? '', time: has?.ret?.time ?? '' });
  const { req, bad, msg } = useReq();
  const run = () => {
    if (!req([['arr', a.date, 'Enter the arrival date'], ...(ret ? [['ret', b.date, 'Enter the arrival date'] as [string, string, string]] : [])])) return false;
    const fl = { arr: a, ...(ret ? { ret: b } : null) };
    apply(program, r, { fl, flights: fl, stg: next, ss: '', upd: 'Just now' }, `${r.name}: flight info added → ${stageName(next)} stage`, { flightDlg: true });
    return true;
  };
  const card = (ret2: boolean, title: ReactNode, sub: string, v: typeof a, set: (x: typeof a) => void, open: boolean, extra?: ReactNode) => (
    <div className="rounded-xl bg-primary-50 p-4 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="w-11 h-11 rounded-full bg-white grid place-items-center shrink-0 text-primary-1000"><PlaneSvg landing={ret2} /></span>
        <span className="min-w-0 flex-1"><span className="block text-base font-medium text-grey-1000">{title}</span><span className="block text-sm text-grey-600">{sub}</span></span>
        {extra}
      </div>
      {open ? <div className="flex flex-col gap-4">
        <UaField label="Flight Number"><UaInput value={v.no} placeholder="e.g. AF006" onChange={(e) => set({ ...v, no: e.target.value })} /></UaField>
        <UaField label="Arrival Airport"><UaInput value={v.air} placeholder="e.g. New York JFK" onChange={(e) => set({ ...v, air: e.target.value })} /></UaField>
        <UaGrid>
          <UaField label={ret2 ? 'Arrival Date' : 'Arrival Date *'}><UaInput className={bad(ret2 ? 'ret' : 'arr', v.date)} type="date" value={v.date} onChange={(e) => set({ ...v, date: e.target.value })} />{msg(ret2 ? 'ret' : 'arr')}</UaField>
          <UaField label="Arrival Time"><UaInput type="time" value={v.time} onChange={(e) => set({ ...v, time: e.target.value })} /></UaField>
        </UaGrid>
      </div> : null}
    </div>
  );
  return (
    <Shell title="Add flight info" icon="m" block onClose={onClose} actions={[moveH(next, run)]}>
      <Body>
        <Sub>{`${r.name} · ${r.major} · ${r.school}`}</Sub>
        {card(false, 'Destination Flight', 'Flight that lands you at your destination', a, setA, true)}
        {card(true, <>Return Home Flight <span className="font-normal text-grey-600">(optional)</span></>, 'The flight that lands you back home', b, setB, ret,
          <button type="button" className="toggle shrink-0" role="switch" aria-checked={ret} aria-label="Add the return home flight" onClick={() => setRet(!ret)} />)}
      </Body>
    </Shell>
  );
}

const RESULTS = ['Not yet', 'Approved', 'Refused', 'Administrative hold', 'Not required'];
function Visa({ program, file, r, isNew, edit, onClose }: { program: string; file: TrackerFile; r: SaRec; isNew: boolean; edit?: string; onClose: () => void }) {
  const next = nextOf(r, file.hidden)!;
  const last = isNew ? undefined : r.vints?.find((x) => x.id === edit) ?? lastVisaTry(r);
  const attempt = (r.vints?.length ?? 0) + (last ? 0 : 1);
  const [d, setD] = useState(last?.date ?? ''), [t, setT] = useState(last?.time ?? ''), [res, setRes] = useState(last?.res || 'Not yet');
  const [recv, setRecv] = useState(!!last?.recvOn), [recvOn, setRecvOn] = useState(last?.recvOn || todayIso()), [resOn, setResOn] = useState(last?.resOn || todayIso()), [note, setNote] = useState('');
  const ahead = !!d && `${d}T${t || '00:00'}` > `${todayIso()}T${new Date().toTimeString().slice(0, 5)}`;
  const value = ahead && ['Approved', 'Refused', 'Administrative hold'].includes(res) ? 'Not yet' : res;
  const moves = (value === 'Approved' && recv) || value === 'Not required';
  const { req, bad, msg } = useReq();
  const run = () => {
    if (value !== 'Not required' && !req([['d', d, 'Enter the interview date'], ['t', t, 'Enter the interview time']])) return false;
    const tries: VisaTry[] = [...(r.vints ?? [])];
    const v: VisaTry = { id: last?.id ?? `v${Date.now()}`, date: d, time: t, res: value === 'Not yet' ? '' : value, ...(value !== 'Not yet' ? { resOn } : null), ...(value === 'Approved' && recv ? { recvOn } : null) };
    if (value !== 'Not required' || d) { const i = tries.findIndex((x) => x.id === v.id); if (i >= 0) tries[i] = v; else tries.push(v); }
    const patch: Partial<SaRec> = { vints: tries, upd: 'Just now', ...(note.trim() ? { vnotes: [...(r.vnotes ?? []), { t: note.trim(), by: 'Saeed Gamal', at: 'Just now' }] } : null), ...(value === 'Not required' ? { visaNR: 1 } : null), ...(moves ? { stg: next, ss: '' } : null) };
    const msg = moves ? (value === 'Not required' ? `${r.name}: visa not required → ${stageName(next)} stage` : `${r.name}: visa received → ${stageName(next)} stage`)
      : value === 'Approved' ? `${r.name}: visa approved · waiting to receive it` : value === 'Refused' ? `${r.name}: visa refused · stays in Visa stage` : `${r.name}: visa info saved`;
    apply(program, r, patch, msg);
    return true;
  };
  return (
    <Shell title={isNew ? 'Record new visa attempt' : 'Record visa info'} icon={moves ? 'm' : null} block onClose={onClose} actions={[moves ? moveH(next, run) : primary('Save', run)]}>
      <Body>
        <Sub>{`${r.name} · ${r.school}${attempt > 1 ? ` · attempt ${attempt}` : ''}`}</Sub>
        <UaGrid>
          <UaField label="Interview date *"><UaInput className={bad('d', d)} type="date" value={d} onChange={(e) => setD(e.target.value)} />{msg('d')}</UaField>
          <UaField label="Interview time *"><UaInput className={bad('t', t)} type="time" value={t} onChange={(e) => setT(e.target.value)} />{msg('t')}</UaField>
        </UaGrid>
        <Label label="Visa result"><Radios value={value} onPick={setRes} values={RESULTS.map((x) => [x])} disabled={ahead ? ['Approved', 'Refused', 'Administrative hold'] : []} />
          {ahead ? <span className="text-xs font-normal text-grey-600">The interview is still ahead. You can record the result after the interview date.</span> : null}
        </Label>
        {value !== 'Not yet' && value !== 'Not required' ? <div className="flex flex-col gap-1.5"><UaField label="Result date *"><UaInput type="date" value={resOn} max={todayIso()} onChange={(e) => setResOn(e.target.value)} /></UaField><p className="text-xs text-grey-600">The day the embassy gave the result. It shows under the status.</p></div> : null}
        {value === 'Approved' ? <div className="rounded-xl bg-primary-50 p-3 flex flex-col gap-3">
          <Check label="Visa received" checked={recv} onChange={setRecv} />
          {recv ? <UaField label="Received on"><UaInput type="date" value={recvOn} onChange={(e) => setRecvOn(e.target.value)} /></UaField> : null}
          <p className="text-xs text-grey-600">{recv ? `The student moves to ${stageName(next)} stage.` : 'Not received yet: the student stays in Visa stage until you record it.'}</p>
        </div> : null}
        {value === 'Refused' ? <UaNote>The student stays in Visa stage. Record a new attempt when they apply again.</UaNote> : null}
        {value === 'Not required' ? <UaNote>The student doesn’t need a visa for this program and moves to <b>{stageName(next)}</b> stage.</UaNote> : null}
        <UaField label="Notes (optional)"><UaTextarea rows={3} className="w-full min-h-[72px] rounded-xl border border-primary-200 px-3 py-2.5 text-sm font-normal resize-y" value={note} placeholder="Anything about the interview or the embassy" onChange={(e) => setNote(e.target.value)} /></UaField>
      </Body>
    </Shell>
  );
}

function VisaReceived({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const next = nextOf(r, file.hidden)!, last = lastVisaTry(r)!;
  const [what, setWhat] = useState(''), [on, setOn] = useState(todayIso()), [copy, setCopy] = useState(''), [note, setNote] = useState('');
  const { req, bad, msg } = useReq();
  const run = () => {
    if (!what) return false;
    const tries = (r.vints ?? []).map((v) => (v.id !== last.id ? v : what === 'Visa received' ? { ...v, recvOn: on, recvFile: copy } : { ...v, res: 'Refused', resOn: todayIso(), refusedAfter: 1 }));
    if (what === 'Visa received') { if (!req([['on', on, 'Enter the date']])) return false; apply(program, r, { vints: tries, stg: next, ss: '', upd: 'Just now' }, `${r.name}: visa received → ${stageName(next)} stage`); }
    else apply(program, r, { vints: tries, upd: 'Just now', ...(note.trim() ? { vnotes: [...(r.vnotes ?? []), { t: note.trim(), by: 'Saeed Gamal', at: 'Just now' }] } : null) }, `${r.name}: visa refused after approval · stays in Visa stage`);
    return true;
  };
  return (
    <Shell title="Record visa received" icon={what === 'Visa received' ? 'm' : null} block onClose={onClose} actions={[what === 'Visa received' ? moveH(next, run) : primary('Save', run, !what)]}>
      <Body>
        <Sub>{`${r.name} · ${r.school} · approved after the interview of ${date(last.date)}`}</Sub>
        <Label label="What happened? *"><Radios value={what} onPick={setWhat} values={[['Visa received'], ['Refused after approval']]} /></Label>
        {what === 'Visa received' ? <>
          <UaField label="Received on *"><UaInput className={bad('on', on)} type="date" value={on} onChange={(e) => setOn(e.target.value)} />{msg('on')}</UaField>
          <Label label="Copy of the visa (optional)"><Attach text="Attach file" onPick={setCopy} /></Label>
        </> : null}
        {what === 'Refused after approval' ? <>
          <UaField label="Note (optional)"><UaTextarea value={note} placeholder="What the embassy said" onChange={(e) => setNote(e.target.value)} /></UaField>
          <UaNote>The student stays in Visa stage as Refused. Record a new attempt when they apply again.</UaNote>
        </> : null}
      </Body>
    </Shell>
  );
}

function Join({ program, r, onClose }: { program: string; r: SaRec; onClose: () => void }) {
  const [on, setOn] = useState(todayIso()), [no, setNo] = useState(''), [proof, setProof] = useState('');
  const com = hasCom(r);
  const { req, bad, msg } = useReq();
  const run = () => {
    if (!req([['on', on, 'Enter the join date']])) return false;
    apply(program, r, { status: 'Enrolled', detail: 'Enrolment confirmed', enr: on, stuNo: no, joinFile: proof, ...(com ? { pst: 'Active' as const, stg: 'Commission', ss: 'Invoice not created', comSt: 'Can be claimed' } : { pst: 'Completed' as const, stg: 'Join', ss: '' }), upd: 'Just now' }, com ? `${r.name}: joined → Commission` : `${r.name}: joined — Completed`);
    return true;
  };
  return (
    <Shell title="Confirm join" icon={com ? 'm' : null} block onClose={onClose} actions={[com ? moveH('Commission', run) : primary('Confirm join and complete', run)]}>
      <Body>
        <Sub>{`${r.name} · ${r.major} · ${r.school}`}</Sub>
        <UaGrid>
          <UaField label="Join date *"><UaInput className={bad('on', on)} type="date" value={on} onChange={(e) => setOn(e.target.value)} />{msg('on')}</UaField>
          <UaField label="Student number (optional)"><UaInput value={no} placeholder="Enter the student number" onChange={(e) => setNo(e.target.value)} /></UaField>
        </UaGrid>
        <Label label="Proof (optional)"><Attach text="Attach proof" onPick={setProof} /></Label>
        <UaNote>{com ? <>The application moves to <b>Commission</b> stage, where you create the invoice ({planText(r)}) and record the payments.</> : <>This school pays no commission, so the application becomes <b>Completed</b>.</>}</UaNote>
      </Body>
    </Shell>
  );
}

/** Reasons offered at each stage (`EXR_BY`). */
function exitReasons(stg: string, order: string[]) {
  const i = order.indexOf(stg), offer = order.indexOf('Offer'), visa = order.indexOf('Visa');
  return ['Withdrawn by student', 'Accepted another offer', ...(i < visa ? ['Deadline passed'] : []), ...(i <= offer ? ['Not eligible'] : []), ...(i >= offer && i < visa ? ['Rejected by school'] : []), ...(i >= visa ? ['Visa refused'] : []), 'Other'];
}
const ORDER = ['Shortlist', 'Preparing', 'Uni Application', 'Offer', 'Deposit', 'Final Offer', 'Visa', 'Flight', 'Accommodation', 'Join', 'Commission'];
function Exit({ program, r, reason, onClose }: { program: string; r: SaRec; reason?: string; onClose: () => void }) {
  const { ready } = useLedger();
  const [xr, setXr] = useState(reason ?? ''), [xn, setXn] = useState(''), [choice, setChoice] = useState<ExitRefundChoice | null>(null);
  if (ready) addSaRecord({ id: r.id, stuId: r.studentId ?? '', name: r.name, school: r.school, program: r.program, assigned: r.assigned, pst: r.pst, lastActive: true });
  const l = ready ? ledgerOf(r.id) : undefined;
  const pays = l ? allPayments(l.inv) : [];
  const ask = !!l && pays.length > 0 && canRefund(r.id);
  const run = () => {
    if (!xr) { toast('Pick a reason'); return false; }
    apply(program, r, { pst: 'Exited', xr, xs: r.stg, xn, was: r.status, status: 'Closed', detail: xr, closedOn: todayIso(), closedBy: 'You', wreq: null, ss: '', upd: 'Just now' }, `${r.name}: exited — ${xr}`);
    if (ask && choice) afterExit(r.id, choice);
    return true;
  };
  return (
    <Shell title="Exit application" icon="r" onClose={onClose} actions={[cancel, { label: 'Exit application', variant: 'danger', onClick: run as () => void, disabled: !xr || (ask && !choice), saves: true, className: !xr || (ask && !choice) ? 'opacity-50 cursor-not-allowed' : undefined }]}>
      <Body>
        <UaNote>{`${r.major} · ${r.school}. Exit is allowed at any stage. `}<b>Rejoin</b> brings the record back to <b>{stageName(r.stg)}</b> stage.</UaNote>
        <Label label="Reason *"><UaOptions values={exitReasons(r.stg, ORDER)} value={xr} onPick={setXr} /></Label>
        <UaField label="Note (optional)"><UaTextarea value={xn} placeholder="Add a note" onChange={(e) => setXn(e.target.value)} /></UaField>
      </Body>
      {ask ? <ExitRefund value={choice} onChange={setChoice} paid={ledgerMoney(Math.max(0, pays.reduce((t, p) => t + p.amt - refunded(p), 0)))}
        invoices={l!.inv.filter((i) => i.payments.length).map((i) => ({ no: i.no, paid: ledgerMoney(i.payments.reduce((t, p) => t + p.amt, 0)) }))} /> : null}
    </Shell>
  );
}

function RejectRequest({ program, r, onClose }: { program: string; r: SaRec; onClose: () => void }) {
  const [why, setWhy] = useState(''), [err, setErr] = useState(false);
  const run = () => {
    if (!why.trim()) { setErr(true); return false; }
    const before = { ...r };
    const undo = change(program, r.id, { wreq: null, wrej: { why: why.trim(), on: todayIso() }, upd: 'Just now' });
    stageToast(program, `Withdrawal request rejected · ${r.name} stays active at ${r.school}`, undo, [before]);
    return true;
  };
  return (
    <Shell title="Reject withdrawal request" onClose={onClose} actions={[cancel, { label: 'Reject request', variant: 'primary', onClick: run as () => void, saves: true }]}>
      <Body>
        <p className="text-sm text-grey-600">{`${r.name} · ${r.school} · ${r.major}`}</p>
        <p className="text-xs text-grey-600">{`Request from the Student Portal · ${r.wreq?.at ?? ''}`}</p>
        <p className="text-sm text-grey-800">{`“${r.wreq?.why ?? ''}”`}</p>
        <UaField label="Reason *"><UaTextarea value={why} placeholder="Why is the request rejected?" onChange={(e) => { setWhy(e.target.value); setErr(false); }} /></UaField>
        {err ? <span className="text-xs text-red-600" role="alert">Enter a reason.</span> : null}
      </Body>
    </Shell>
  );
}

function UndoMove({ program, r, to, run, onClose }: { program: string; r: SaRec; to: string; run: () => void; onClose: () => void }) {
  void program;
  const from = r.pst === 'Completed' ? 'Completed' : r.stg;
  return (
    <Shell title={`Undo the move to ${stageName(from)} stage?`} icon="p" block onClose={onClose} actions={[primary(`Undo and move back to ${stageName(to)} stage`, run)]}>
      <Body>
        <Sub>{`${r.name} · ${r.major} · ${r.school}`}</Sub>
        <UaNote>This <b>undoes</b> the move to <b>{stageName(from)}</b> stage: the application goes back to <b>{stageName(to)}</b> stage exactly as it was, and what you recorded in {stageName(from)} is removed.</UaNote>
      </Body>
    </Shell>
  );
}

function Priority({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const [p, setP] = useState(String(r.prio));
  const run = () => {
    const k = +p;
    const mine = file.rows.filter((x) => x.name === r.name).sort((a, b) => a.prio - b.prio).filter((x) => x.id !== r.id);
    mine.splice(k - 1, 0, r);
    const undos = mine.map((x, i) => change(program, x.id, { prio: i + 1 }, false));
    stageToast(program, `${r.name}: ${r.major} is now priority ${k}`, () => undos.reverse().forEach((u) => u()), []);
    return true;
  };
  return (
    <Shell title="Change priority" onClose={onClose} actions={[cancel, primary('Save', run)]}>
      <Body>
        <UaNote>{`${r.name} has ${r.of} applications. Priority 1 is the first applied.`}</UaNote>
        <Label label={`New priority for ${r.major}`}><UaOptions values={Array.from({ length: r.of }, (_, i) => String(i + 1))} value={p} onPick={setP} /></Label>
      </Body>
    </Shell>
  );
}

/** Every commission invoice is paid or voided (`saAskDone`). */
function AskDone({ program, r, onClose }: { program: string; r: SaRec; onClose: () => void }) {
  const paid = r.invs?.filter((x) => x.paid).length ?? 0, voided = r.invs?.filter((x) => x.void).length ?? 0;
  return (
    <Shell title={`Move ${r.name} to Completed?`} icon="m" onClose={onClose} actions={[{ label: 'Stay in Commission', variant: 'white' }, { ...primary('Move to Completed', () => apply(program, r, { pst: 'Completed', ss: '', comSt: 'Received', comPaidOn: todayIso(), upd: 'Just now' }, `${r.name} moved to Completed`)), saves: false }]}>
      <div className="flex flex-col gap-3">
        <p className="text-grey-700">Every commission invoice for <b className="font-medium">{r.school}</b> is now paid or voided.</p>
        <div className="flex flex-wrap gap-2">{paid ? <span className="pill !h-7 bg-green-100 text-green-700">{paid} paid</span> : null}{voided ? <span className="pill !h-7 bg-grey-100 text-grey-700">{voided} voided</span> : null}</div>
        <p className="text-sm text-grey-600">If you stay, the next action becomes Move to Completed.</p>
      </div>
    </Shell>
  );
}

export function TrackerDialog({ program, file, state, onClose, onState, onUndoMove }: Props & { onUndoMove: (r: SaRec, to: string) => void }) {
  /* the record as it was when the dialog opened: the closing animation must not re-read the changed one */
  const [r] = useState(() => file.rows.find((x) => x.id === state.id)!);
  const p = { program, file, r, onClose };
  const ask = () => onState({ kind: 'done', id: r.id });
  switch (state.kind) {
    case 'approve': return <Approve {...p} />;
    case 'anyway': return <Anyway {...p} />;
    case 'submit': return <Submit {...p} />;
    case 'school': return <School {...p} onState={onState} />;
    case 'schedule': return <Schedule {...p} edit={state.reason === 'edit'} />;
    case 'deposit': return <Deposit {...p} />;
    case 'deferral': return <Deferral {...p} />;
    case 'final': return <Final {...p} />;
    case 'flight': return <FlightAdd {...p} />;
    case 'visa': return <Visa {...p} edit={state.reason?.startsWith('edit:') ? state.reason.slice(5) : undefined} isNew={!state.reason?.startsWith('edit:') && (state.reason === 'new' || visaState(r) === 'Refused')} />;
    case 'visaRecv': return <VisaReceived {...p} />;
    case 'join': return <Join {...p} />;
    case 'exit': return <Exit {...p} reason={state.reason} />;
    case 'wReject': return <RejectRequest {...p} />;
    case 'undo': return <UndoMove program={program} r={r} to={state.to!} run={() => onUndoMove(r, state.to!)} onClose={onClose} />;
    case 'priority': return <Priority {...p} />;
    case 'done': return <AskDone program={program} r={r} onClose={onClose} />;
    case 'invoice': return <CreateInvoice {...p} />;
    /* nothing left to pay: ask to complete, or create the invoices first */
    case 'pay': return (r.invs ?? []).some((x) => !x.paid && !x.void) ? <AddPayment {...p} invoice={state.inv} onDone={ask} /> : r.invs?.length ? <AskDone program={program} r={r} onClose={onClose} /> : <CreateInvoice {...p} />;
    case 'editPay': return <EditPayment {...p} invoice={state.inv!} index={state.index!} onDone={ask} />;
    case 'void': return <VoidInvoice {...p} invoice={state.inv!} onDone={ask} />;
    case 'paid': return <MarkPaid {...p} />;
    case 'apU': return <ApproveStart {...p} />;
    case 'rejU': return <RejectApplication {...p} />;
    default: return null;
  }
}
