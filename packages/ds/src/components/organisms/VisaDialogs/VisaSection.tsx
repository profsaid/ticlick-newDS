import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { VisaStatusPill } from '@/components/molecules/VisaStatusCell';
import { pendingVisa, visaDate, visaNextAction, visaStatus, visaTime, VISA_HEX, type VisaRecord } from '@/utils/visa';

export interface VisaSectionProps {
  record: VisaRecord;
  onUnlock?: () => void;
  onEdit?: (attemptId: string) => void;
  onDelete?: (attemptId: string) => void;
  onAddNote?: () => void;
  onAction?: (act: 'unlock' | 'record' | 'attempt' | 'received') => void;
}

/** The "Visa Info" card of a participant's side profile (prototype `ceVisaSec`): locked, or status, attempts, notes and the next step. */
export function VisaSection({ record, onUnlock, onEdit, onDelete, onAddNote, onAction }: VisaSectionProps) {
  if (!record.open) {
    return (
      <>
        <div className="flex items-center gap-3 py-1" data-ce-visa="">
          <span className="w-9 h-9 rounded-lg bg-secondary-100 grid place-items-center shrink-0"><Icon name="vx:lock" size={16} color="#FD8100" /></span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-grey-1000">Visa stage hasn’t been unlocked yet</div>
            <div className="text-xs text-grey-600">This stage is currently unavailable to the participant.</div>
          </div>
        </div>
        <button type="button" className="btn h-9 px-3 !text-sm mt-2 !bg-primary-100 !text-primary-1000 self-start" onClick={onUnlock}>Unlock Visa stage</button>
      </>
    );
  }
  const status = visaStatus(record);
  const next = visaNextAction(status);
  const list = [...record.vints].sort((a, b) => `${b.date || ''}${b.time || ''}`.localeCompare(`${a.date || ''}${a.time || ''}`));
  return (
    <>
      <div className="flex items-center justify-between gap-3 text-sm py-1 mb-1" data-ce-visa=""><span className="text-grey-600">Status</span><VisaStatusPill status={status} /></div>
      {list.length ? (
        <div className="flex flex-col gap-2">
          {list.map((v, i) => {
            const x = v.res || pendingVisa(v), hex = VISA_HEX[x] ?? '#6B7280';
            return (
              <div key={v.id} className={clsx('rounded-xl p-3 flex flex-col gap-1', i ? 'border border-primary-200' : 'bg-primary-50')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-grey-1000">{list.length > 1 ? `Attempt ${list.length - i} · ` : ''}{visaDate(v.date)}{v.time ? ` · ${visaTime(v.time)}` : ''}</span>
                  <div className="leading-tight min-w-0"><span className="inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap" style={{ color: hex }}><span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: hex }} />{x}</span></div>
                </div>
                {x === 'Approved' ? <Row label="Visa">{v.recvOn ? <span className="text-green-700">Received {visaDate(v.recvOn)}</span> : <span style={{ color: '#C27803' }}>Waiting to receive</span>}</Row> : null}
                {v.refusedAfter ? <Row label="Refused">After approval</Row> : null}
                <div className="flex gap-3 text-xs mt-1">
                  <button type="button" className="text-primary-1000 font-medium hover:underline" onClick={() => onEdit?.(v.id)}>Edit</button>
                  <button type="button" className="text-red-600 font-medium hover:underline" onClick={() => onDelete?.(v.id)}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      ) : <Row label="Interview"><span className="text-grey-500 font-normal">—</span></Row>}
      <div className="mt-2 pt-2 border-t border-primary-100">
        {record.notes.length ? record.notes.map((n, i) => <div key={i} className="text-sm text-grey-800 py-1">{n.t}<div className="text-xs text-grey-500">{n.by} · {n.at}</div></div>) : <Row label="Notes"><span className="text-grey-500 font-normal">—</span></Row>}
        <button type="button" className="mt-1 text-sm font-medium text-primary-1000 hover:underline" onClick={onAddNote}>+ Add note</button>
      </div>
      {next ? <button type="button" className="btn btn-p h-9 px-3 !text-sm mt-3 self-start" onClick={() => onAction?.(next.act)}>{next.label}</button> : null}
    </>
  );
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-3 text-sm py-1"><span className="text-grey-600 shrink-0">{label}</span><span className="text-grey-1000 font-medium text-right truncate min-w-0">{children}</span></div>;
}
