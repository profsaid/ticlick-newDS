/** Hovering a status cell of the Tracker shows what happened in that status (`.ss-hc`); clicking still opens the side profile at its section. */
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { comLabel, date, daysTo, lastVisaTry, money, planText, stageName, statusHex, statusLabel, time12, type SaRec, type TrackerFile } from './model';

const Row = ({ label, children }: { label: string; children: ReactNode }) => (children ? (
  <div className="flex items-start justify-between gap-4 text-sm py-1"><span className="text-grey-600 shrink-0">{label}</span><span className="text-grey-1000 font-medium text-right min-w-0 break-words">{children}</span></div>
) : null);
const d = (v?: string) => (v ? date(v) : '');
const dt = (v?: string) => (v ? `${date(v.slice(0, 10))}${v.slice(11, 16) ? ` · ${time12(v.slice(11, 16))}` : ''}` : '');

/** The rows of the card, only the ones that have a value. */
function rows(r: SaRec): Array<[string, ReactNode]> {
  const s = r.pst === 'Active' ? r.ss : '';
  const a = (r.intAppt ?? {}) as { type?: string; platform?: string; link?: string; city?: string; country?: string; title?: string; tz?: string; who?: { name?: string } | null };
  const invoices = (): Array<[string, ReactNode]> => (r.invs ?? []).map((x) => [`Year ${x.y} · ${x.no}`, x.paid
    ? <span className="text-green-700">Paid {d(x.paidOn)}</span>
    : `${(x as { cur?: string }).cur || r.cur || ''}${Math.round(x.amt - (x.paidAmt || 0)).toLocaleString()} due ${d(x.u)}`]);
  if (r.pst === 'Exited') return [['Reason', r.xr || 'Other'], ['Left at', stageName(r.xs || r.stg)], ['Exited on', d(r.closedOn)], ['Note', r.xn || '']];
  if (r.pst === 'Completed') return [['Joined', d(r.enr)], ['Commission', comLabel(r)]];
  switch (s) {
    case 'Deferral requested': return [['Asked to move to', r.deferTo || ''], ['Current intake', r.intake || ''], ['Requested on', d(r.deferOn)], ['Reason', r.deferWhy || ''], ['Waiting for', 'The school’s answer']];
    case 'Interview requested': return [['Interview', dt(r.intAt)], ['Title', a.title || ''],
      ['Meeting', a.link ? <>{a.platform || ''} · <span className="text-primary-1000">{a.link.replace(/^https?:\/\//, '').slice(0, 28)}</span></> : a.type === 'Onsite' ? [a.city, a.country].filter(Boolean).join(', ') || 'Location not added yet' : `${a.platform || ''} · Link not added yet`],
      ['Timezone', a.tz || ''], ['Interviewer', a.who?.name || '']];
    case 'Waitlisted': return [['Review date', d(r.waitDate) || 'Not given'], ['Submitted', d(r.sub)]];
    case 'More info requested': return [['School asked for', r.infoAsk || ''], ['Due', d(r.infoDue) || 'No date']];
    case 'Waiting school decision': return [['Submitted', d(r.sub)], ['Channel', r.ch || ''], ['School reference', r.ref || ''], ['Response expected', d(r.respBy) || 'Not given'], ['Days waiting', r.sub ? String(-daysTo(r.sub)) : '']];
    case 'Deposit due': return [['Offer', r.offer || ''], ['Deposit', r.depAmt || (r.dep ? money(r, r.dep) : '')], ['Student must accept by', d(r.acceptBy)], ['Offer letter', r.offerFile || '']];
    case 'Fixing': return [['Your comment', r.fixNote || ''], ['Waiting for', 'The student to fix and resubmit']];
    case 'Invoice not created': return [['Joined', d(r.enr)], ['Commission', planText(r)]];
    case 'Invoice sent': case 'Partly paid': return invoices();
    case 'Pending review': return [['Submitted by the student', r.upd || ''], ['Next', 'Review the application']];
    case 'In progress': return [['Student', 'Filling in the application']];
    default: break;
  }
  const last: Array<[string, ReactNode]> = [['Last update', r.upd || '']];
  switch (r.stg) {
    case 'Visa': {
      const v = lastVisaTry(r);
      return v ? [['Interview', dt(`${v.date || ''}T${v.time || ''}`)], ['Visa result', v.res || 'Not yet'], ['Received on', d(v.recvOn)], ['Attempts', (r.vints ?? []).length > 1 ? String(r.vints!.length) : '']] : [['Interview', 'Not booked yet']];
    }
    case 'Uni Application': return [['Application deadline', d(r.appDl) || 'Not given'], ['Approved', r.movedAnyway ? 'Moved anyway' : 'Yes']];
    case 'Final Offer': return r.depAmt || r.depOn ? [['Deposit paid', r.depAmt || ''], ['Paid on', d(r.depOn)]] : last;
    case 'Flight': return r.intake || r.visaOk ? [['Program starts', r.intake || ''], ['Visa approved', d(r.visaOk)]] : last;
    case 'Join': return r.intake || r.fl?.arr?.date ? [['Program starts', r.intake || ''], ['Arrival', d(r.fl?.arr?.date || '')]] : last;
    case 'Shortlist': { const x = r as SaRec & { added?: string; enrolled?: string }; const added = d(x.added || x.enrolled || ''); return added || r.appDl ? [['Added', added], ['Application deadline', d(r.appDl)]] : last; }
    default: return last;
  }
}

export function StatusHoverCard({ file }: { file: TrackerFile }) {
  const [at, setAt] = useState<{ id: string; el: HTMLElement } | null>(null);
  const [card, setCard] = useState<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ left: -9999, top: 0 });
  useEffect(() => {
    let timer = 0, pending: string | null = null, shown: string | null = null;
    const hide = () => { window.clearTimeout(timer); pending = null; shown = null; setAt(null); };
    const over = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest?.<HTMLElement>('[data-ss]');
      if (!b) { if (shown && !(e.target as HTMLElement).closest?.('.ss-hc')) hide(); return; }
      const id = b.dataset.ss!;
      if (shown === id || pending === id) return;
      hide(); pending = id;
      timer = window.setTimeout(() => { pending = null; shown = id; setPos({ left: -9999, top: 0 }); setAt({ id, el: b }); }, 250);
    };
    const click = (e: MouseEvent) => { if ((e.target as HTMLElement).closest?.('[data-ss]')) hide(); };
    document.addEventListener('mouseover', over, true);
    document.addEventListener('scroll', hide, true);
    document.addEventListener('click', click, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('mouseover', over, true); document.removeEventListener('scroll', hide, true); document.removeEventListener('click', click, true); };
  }, []);
  useLayoutEffect(() => {
    if (!at || !card) return;
    const R = at.el.getBoundingClientRect(), h = card.offsetHeight;
    setPos({ left: Math.max(8, Math.min(R.left, window.innerWidth - 308)), top: R.bottom + 6 + h > window.innerHeight - 8 ? R.top - 6 - h : R.bottom + 6 });
  }, [at, card]);
  const r = at ? file.rows.find((x) => x.id === at.id) : undefined;
  if (!r) return null;
  const word = statusLabel(r, file.docs);
  const list = rows(r).filter(([, v]) => !!v);
  return createPortal(
    <div ref={setCard} className="ss-hc fixed z-[300] w-[300px] rounded-xl border border-primary-200 bg-white shadow-xl p-3.5" role="tooltip" style={pos}>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-sm font-semibold text-grey-1000">
          {r.pst !== 'Active' ? <span style={{ color: r.pst === 'Exited' ? '#E02424' : '#057A55' }}>{r.pst}</span>
            : word ? <span className="inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap" style={{ color: statusHex(word) }}><span className="w-2 h-2 rounded-full shrink-0" style={{ background: statusHex(word) }} aria-hidden="true" />{word}</span> : <span className="text-grey-500">—</span>}
        </span>
        <span className="text-xs text-grey-500">{stageName(r.pst === 'Exited' ? r.xs || r.stg : r.stg)}</span>
      </div>
      {list.length ? list.map(([l, v]) => <Row key={l} label={l}>{v}</Row>) : <div className="text-sm text-grey-600">No details yet.</div>}
      <div className="mt-2 pt-2 border-t border-primary-100 text-xs text-primary-1000 font-medium">Click to open in the side profile</div>
    </div>, document.body);
}
