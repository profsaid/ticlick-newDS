/** Shortlist: approve or reject the applications waiting for review (`saApU`, `saRejU`). */
import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Modal } from '@/components/molecules/Modal';
import { UaField, UaNote, UaTextarea } from '@/components/organisms/AddPaymentDrawer/UaForm';
import { Shell } from '@crm/shared/status/MoveShell';
import { applyAll } from './apply';
import { today, type SaRec, type TrackerFile } from './model';

const short = (s: string) => s.replace(/^(The )?University of /, '').replace(/ University$/, '');
export const waitingOf = (file: TrackerFile, r: SaRec) => file.rows.filter((x) => x.name === r.name && x._await && x.pst === 'Active').sort((a, b) => (a.prio || 0) - (b.prio || 0));

export function approveApplications(program: string, list: SaRec[]) {
  const r = list[0];
  applyAll(program, list, (x) => { Object.assign(x, { stg: 'Preparing', status: 'Preparing', detail: 'Collecting documents', upd: 'Just now' }); delete x._await; },
    list.length > 1 ? `${r.name}: ${list.length} applications can start` : `${r.name}: ${r.major} · ${short(r.school)} can start`);
}

function Checks({ list, ids, onToggle, red }: { list: SaRec[]; ids: string[]; onToggle: (id: string, on: boolean) => void; red?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {list.map((x) => (
        <label key={x.id} className={clsx('flex items-center gap-3 min-h-14 px-3 py-2 rounded-xl border border-primary-200 cursor-pointer hover:bg-primary-50', red ? 'has-[:checked]:border-red-600 has-[:checked]:bg-red-50' : 'has-[:checked]:border-primary-1000 has-[:checked]:bg-primary-100')}>
          <input type="checkbox" className={clsx('ck shrink-0', red && 'ck-red')} checked={ids.includes(x.id)} onChange={(e) => onToggle(x.id, e.target.checked)} />
          <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-grey-1000 truncate">{x.major}</span><span className="block text-xs text-grey-600 truncate">{x.school}</span></span>
          <span className="text-xs text-grey-600 shrink-0">Priority {x.prio || '—'}</span>
        </label>
      ))}
    </div>
  );
}

export function ApproveStart({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const [list] = useState(() => waitingOf(file, r));
  const [ids, setIds] = useState([r.id]);
  const run = () => {
    if (!ids.length) return;
    approveApplications(program, list.filter((x) => ids.includes(x.id))); onClose();
  };
  return (
    <Modal title="Approve & Start Application" wide block onClose={onClose}
      actions={[{ label: ids.length > 1 ? `Approve & Start ${ids.length} applications` : 'Approve & Start Application', variant: 'primary', disabled: !ids.length, onClick: run }]}>
      <div className="flex flex-col gap-4">
        <UaNote>{`${r.name} has ${list.length} applications waiting for review. Check the ones you approve.`}</UaNote>
        <Checks list={list} ids={ids} onToggle={(id, on) => setIds(on ? [...ids, id] : ids.filter((x) => x !== id))} />
      </div>
    </Modal>
  );
}

const WHY = ['Withdrawn by student', 'Accepted another offer', 'Deadline passed', 'Not eligible', 'Other'];
export function RejectApplication({ program, file, r, onClose }: { program: string; file: TrackerFile; r: SaRec; onClose: () => void }) {
  const [list] = useState(() => waitingOf(file, r));
  const [ids, setIds] = useState([r.id]);
  const [why, setWhy] = useState(''), [note, setNote] = useState('');
  const n = list.length > 1 ? ids.length : 1;
  const label = n > 1 ? `Reject ${n} applications` : 'Reject application';
  const off = !why || !n;
  const run = () => {
    if (off) return false;
    const chosen = list.length > 1 ? list.filter((x) => ids.includes(x.id)) : list;
    applyAll(program, chosen, (x) => { Object.assign(x, { was: x.status, status: 'Closed', detail: why, pst: 'Exited', xr: why, xs: 'Shortlist', xn: note.trim(), closedOn: today(), closedBy: 'Saeed Gamal', upd: 'Just now' }); delete x._await; },
      chosen.length > 1 ? `${r.name}: ${chosen.length} applications rejected` : `${r.name}: ${chosen[0].major} · ${short(chosen[0].school)} rejected`);
    return true;
  };
  return (
    <Shell title="Reject application" icon="r" block onClose={onClose}
      actions={[{ label, variant: 'danger', disabled: off, className: off ? 'opacity-50 cursor-not-allowed' : undefined, onClick: run as () => void, content: <><Icon name="vx:logout" size={18} /><span>{label}</span></> }]}>
      <div className="flex flex-col gap-4">
        <p className="-mt-2 text-sm text-grey-600">{r.name} · rejected applications move to <b className="font-medium text-grey-900">Exited</b>.</p>
        {list.length > 1 ? <div className="flex flex-col gap-1.5 text-sm font-medium text-grey-900"><span>Applications to reject *</span><Checks red list={list} ids={ids} onToggle={(id, on) => setIds(on ? [...ids, id] : ids.filter((x) => x !== id))} /></div>
          : <div className="text-sm text-grey-800"><b className="font-medium">{r.major}</b> · {r.school}</div>}
        <div className="flex flex-col gap-1.5 text-sm font-medium text-grey-900"><span>Reason *</span>
          <div className="grid grid-cols-2 gap-2" role="radiogroup">
            {WHY.map((v) => (
              <button key={v} type="button" aria-pressed={v === why} className={clsx('ua-opt min-h-11 py-2 px-3 rounded-xl border text-sm text-left inline-flex items-center gap-2.5', v === why ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 bg-white text-grey-800')} onClick={() => setWhy(v)}>
                <span className={clsx('w-4 h-4 rounded-full border-2 grid place-items-center shrink-0', v === why ? 'border-primary-1000' : 'border-grey-400')}>{v === why ? <span className="w-2 h-2 rounded-full bg-primary-1000" /> : null}</span><span className="leading-tight">{v}</span>
              </button>
            ))}
          </div>
        </div>
        <UaField label="Note (optional)"><UaTextarea rows={3} value={note} placeholder="Why the application is rejected" onChange={(e) => setNote(e.target.value)} /></UaField>
      </div>
    </Shell>
  );
}
