/**
 * The side profile of one university application (prototype `saSubOpen`, modules of 15–28 Dec): the student's universities as tags after "Lead",
 * the header with the application status, then Main Info, one card per stage reached (newest first, the current one with its next action),
 * Notes & Tasks and Activity Logs; the footer of Shortlist (Reject · Approve & Start Application) and Preparing (Reject · Review Application · Approve and move).
 */
import { change } from './store';
import { LiveDocCell } from '@crm/shared/table/cells';
import type { DocumentStatus } from '@/components/organisms/DataTable/cells/DocumentCell';
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import type { SideProfileNotesData } from '@/components/organisms/SideProfile/sections';
import { useSideNotes } from '@crm/shared/profile/useSideNotes';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';
import { Modal } from '@/components/molecules/Modal';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { WithdrawalBanner } from '@/components/molecules/WithdrawalBanner';
import { UaTextarea, UaField } from '@/components/organisms/AddPaymentDrawer/UaForm';
import { CommissionLog } from '@/components/organisms/CommissionLog';
import { SideProfile, type SideProfileCardSpec } from '@/components/organisms/SideProfile';
import { leadCards } from '@/components/organisms/SideProfile/sections';
import { useCopyToast } from '@crm/shared/profile/useCopyToast';
import { toast } from '@crm/shared/toast/toast';
import { apply } from './apply';
import { CommissionValue, stepLabel, visaWord, type Acts } from './columns';
import type { DialogState } from './dialogs';
import { removePayment, restoreInvoice } from './invoices';
import { answersOf, answered, answerStat, openComments, useReviewVersion, useLeadRecord, type Person } from './people';
import {
  canVoid, date, docLabel, hasCom, invoiceStatus, money, payList, planText, prepReady, prepStage, uiApplies, STG, stageName, statusHex, statusLabel, step, time12,
  type SaRec, type TrackerFile, type VisaTry,
} from './model';

export const shortSchool = (s: string) => s.replace(/^(The )?University of /, '').replace(/ University$/, '');
const byPrio = (a: SaRec, b: SaRec) => (a.prio || 0) - (b.prio || 0);

/* ---------- pieces */
const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-3 text-sm py-1"><span className="text-grey-600 shrink-0">{label}</span><span className="text-grey-1000 font-medium text-right truncate min-w-0">{children}</span></div>
);
const Dash = () => <span className="text-grey-500 font-normal">—</span>;
const Muted = ({ children }: { children: ReactNode }) => <span className="text-grey-500">{children}</span>;
export const Word = ({ text, color }: { text: string; color?: string }) => {
  const hex = color ?? statusHex(text);
  return <span className="inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap" style={{ color: hex }}><span className="w-2 h-2 rounded-full shrink-0" style={{ background: hex }} aria-hidden="true" />{text}</span>;
};
const stageWord = (r: SaRec, docs: string[]) => { const l = statusLabel(r, docs); return r.stg === 'Preparing' ? prepStage(r, docs) : l; };

/** The next action of the application with its ⋮, filling the card (`nx` inside `.sp-act`). */
function NextAction({ r, file, acts }: { r: SaRec; file: TrackerFile; acts: Acts }) {
  const s = step(r, file.docs, file.hidden);
  return (
    <div className="sp-act flex items-center gap-1.5">
      {!s ? <span className="flex-1 min-w-0 text-sm text-grey-600">Completed</span> : s.dis ? (
        <Tooltip content={s.dis}><span className="flex-1 min-w-0 inline-flex" tabIndex={0}><button type="button" className="btn !bg-grey-100 !text-grey-500 !border-grey-100 !h-10 px-3 text-sm w-full justify-center cursor-not-allowed" disabled aria-label={`${s.label} — ${s.dis}`}>{stepLabel(s.label, s.key)}</button></span></Tooltip>
      ) : <button type="button" className="btn !bg-primary-100 !text-primary-1000 !border-primary-100 hover:!bg-primary-200 !h-10 px-3 text-sm flex-1 min-w-0 justify-center" onClick={() => acts.step(r, s.key)}>{stepLabel(s.label, s.key)}</button>}
      <button type="button" className="iconbtn !w-10 !h-10 !rounded-lg shrink-0" aria-label="More actions" aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); acts.menu(r, e.currentTarget); }}><Icon name="v:kebab" size={18} /></button>
    </div>
  );
}

/** "University informed" (`uiRow`). */
function Informed({ program, r }: { program: string; r: SaRec }) {
  if (!uiApplies(r)) return null;
  const set = (on: boolean) => apply(program, r, { uniInf: on ? new Date().toISOString().slice(0, 10) : '' }, `${r.name} · ${r.school}: ${on ? 'university informed' : 'marked as not informed'}`);
  const b = 'ml-2 text-xs font-medium text-primary-1000 hover:underline';
  return (
    <Row label="University informed">
      {r.uniInf ? <>{date(r.uniInf)}<button type="button" className={b} onClick={() => set(false)}>Mark as not informed</button></> : <><span className="text-orange-700">Not informed</span><button type="button" className={b} onClick={() => set(true)}>Mark as informed</button></>}
    </Row>
  );
}

/** The interview of an "Interview requested" answer (`saIntBlock`). */
function Interview({ r, onEdit }: { r: SaRec; onEdit: () => void }) {
  const a = (r.intAppt ?? {}) as { type?: string; platform?: string; link?: string; city?: string; country?: string; who?: { name?: string } | null; tz?: string };
  const when = r.intAt ? `${date(r.intAt.slice(0, 10))}${r.intAt.slice(11, 16) ? ` · ${time12(r.intAt.slice(11, 16))}` : ''}` : '';
  return (
    <div className="rounded-xl bg-primary-50 p-3 my-1 flex flex-col gap-0.5" data-sec="int">
      <div className="flex items-center justify-between gap-2 mb-1"><span className="text-sm font-semibold text-grey-1000">Interview</span><button type="button" className="h-8 px-2 rounded-lg inline-flex items-center gap-1.5 text-sm font-medium text-primary-1000 hover:bg-white" onClick={onEdit}><Icon name="v:edit" size={16} color="var(--c-primary-1000)" />Edit</button></div>
      <Row label="Date">{when || <Dash />}</Row>
      <Row label="Platform">{a.platform || <Dash />}</Row>
      {a.type === 'Onsite' ? <Row label="Place">{[a.city, a.country].filter(Boolean).join(', ') || <Muted>Location not added yet</Muted>}</Row>
        : <Row label="Link">{a.link ? <a className="text-primary-1000 hover:underline" href={a.link} target="_blank" rel="noopener noreferrer">{a.link.replace(/^https?:\/\//, '').slice(0, 30)}</a> : <Muted>Link not added yet</Muted>}</Row>}
      <Row label="Interviewer">{a.who?.name || <Dash />}</Row>
      {a.tz ? <Row label="Timezone">{a.tz}</Row> : null}
    </div>
  );
}

/** Visa: one card per attempt, the notes and "+ Add note" (`saVisaSec`). */
function VisaSection({ program, r, onDialog }: { program: string; r: SaRec; onDialog: (s: DialogState) => void }) {
  const [del, setDel] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState('');
  const [noNote, setNoNote] = useState(false);
  const L = [...(r.vints ?? [])].sort((a, b) => ((b.date ?? '') + (b.time ?? '')).localeCompare((a.date ?? '') + (a.time ?? '')));
  const word = (v: VisaTry) => v.res || visaWord({ ...r, vints: [v] });
  return (
    <>
      {L.length ? (
        <div className="flex flex-col gap-2">
          {L.map((v, i) => (
            <div key={v.id} className={clsx('rounded-xl p-3 flex flex-col gap-1', i ? 'border border-primary-200' : 'bg-primary-50')}>
              <div className="flex items-center justify-between gap-2"><span className="text-sm font-medium text-grey-1000">{L.length > 1 ? `Attempt ${L.length - i} · ` : ''}{date(v.date)}{v.time ? ` · ${time12(v.time)}` : ''}</span><Word text={word(v)} /></div>
              {word(v) === 'Approved' ? <Row label="Visa">{v.recvOn ? <span className="text-green-700">Received {date(v.recvOn)}</span> : <span style={{ color: '#C27803' }}>Waiting to receive</span>}</Row> : null}
              {v.refusedAfter ? <Row label="Refused">After approval</Row> : null}
              <div className="flex gap-3 text-xs mt-1">
                <button type="button" className="text-primary-1000 font-medium hover:underline" onClick={() => onDialog({ kind: 'visa', id: r.id, reason: `edit:${v.id}` })}>Edit</button>
                <button type="button" className="text-red-600 font-medium hover:underline" onClick={() => setDel(v.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      ) : <Row label="Interview"><Dash /></Row>}
      <div className="mt-2 pt-2 border-t border-primary-100">
        {r.vnotes?.length ? r.vnotes.map((n, i) => <div key={i} className="text-sm text-grey-800 py-1">{n.t}<div className="text-xs text-grey-500">{n.by} · {n.at}</div></div>) : <Row label="Notes"><Dash /></Row>}
        <button type="button" className="mt-1 text-sm font-medium text-primary-1000 hover:underline" onClick={() => { setNote(''); setNoNote(false); setAdding(true); }}>+ Add note</button>
      </div>
      {del ? (
        <Modal title="Delete interview?" onClose={() => setDel(null)} actions={[{ label: 'Cancel', onClick: () => setDel(null) }, { label: 'Delete', variant: 'danger', saves: false, onClick: () => { apply(program, r, { vints: (r.vints ?? []).filter((v) => v.id !== del) }, 'Interview deleted'); setDel(null); } }]}>
          <p className="text-grey-700">Are you sure you want to delete this visa interview?</p>
        </Modal>
      ) : null}
      {adding ? (
        <Modal title="Add visa note" onClose={() => setAdding(false)} actions={[{ label: 'Add note', variant: 'primary', className: 'flex-1 w-full justify-center', saves: false, onClick: () => {
          if (!note.trim()) { setNoNote(true); return; }
          change(program, r.id, { vnotes: [...(r.vnotes ?? []), { t: note.trim(), by: 'Saeed Gamal', at: 'Just now' }] }); toast('Note added'); setAdding(false);
        } }]}>
          <div className="flex flex-col gap-4"><p className="text-sm text-grey-600">{r.name} · {r.school}</p><UaField label="Note *"><UaTextarea value={note} placeholder="Anything about the interview or the embassy" onChange={(e) => setNote(e.target.value)} />{noNote && !note ? <span className="ua-err text-xs font-normal text-red-600">Write the note</span> : null}</UaField></div>
        </Modal>
      ) : null}
    </>
  );
}

/** Commission: the plan before the invoices, then the log (`saInvSec`, `saComLog`). */
function CommissionSection({ program, r, acts, onDialog }: { program: string; r: SaRec; acts: Acts; onDialog: (s: DialogState) => void }) {
  const [menu, setMenu] = useState<{ no: string; k?: number; anchor: HTMLElement } | null>(null);
  if (!hasCom(r) && !r.invs?.length) return <Row label="Commission"><span className="text-grey-600 font-normal">No commission</span></Row>;
  if (!r.invs?.length) return <Row label="Commission">{planText(r)}</Row>;
  const invs = r.invs.map((x) => {
    const st = invoiceStatus(x), left = Math.max(0, x.amt - (x.paidAmt ?? 0));
    return {
      no: x.no, year: x.y, status: st, amount: money(r, x.amt), due: date(x.u), left: !x.void && !x.paid && (x.paidAmt ?? 0) > 0 ? money(r, left) : undefined,
      voided: x.void ? `Voided · ${x.void.reason} · ${date(x.void.on)}${x.void.note ? ` · ${x.void.note}` : ''}` : undefined,
      payments: x.void ? [] : payList(x).map((p) => ({ amount: money(r, p.a), meta: `${date(p.on)}${p.pm ? ` · ${p.pm}` : ''}${p.file ? ' · receipt' : ''}`, note: p.note })),
    };
  });
  const inv = menu ? r.invs.find((x) => x.no === menu.no) : undefined;
  const items = !inv ? [] : menu!.k !== undefined ? [{ label: 'Edit payment', icon: 'v:edit' }, { label: 'Remove payment', icon: 'v:trash', danger: true }]
    : inv.void ? [{ label: 'Restore invoice', icon: 'v:chevL' }]
    : [...(!inv.paid ? [{ label: 'Add payment', icon: 'v:plus' }] : []), { label: 'Void invoice', icon: 'vx:receipt-disscount', danger: true, disabled: !canVoid(inv), sub: canVoid(inv) ? undefined : 'Remove its payments first' }];
  return (
    <>
      <CommissionLog summary={<CommissionValue r={r} acts={acts} />} invoices={invs}
        onInvoiceMenu={(no, anchor) => setMenu({ no, anchor })} onPaymentMenu={(no, k, anchor) => setMenu({ no, k, anchor })} onAddPayment={(no) => onDialog({ kind: 'pay', id: r.id, inv: no })} />
      {menu && inv ? <DropdownMenu anchor={menu.anchor} open right search={false} items={items} onClose={() => setMenu(null)} onPick={(v) => {
        setMenu(null);
        if (v === 'Add payment') onDialog({ kind: 'pay', id: r.id, inv: inv.no });
        else if (v === 'Void invoice' && canVoid(inv)) onDialog({ kind: 'void', id: r.id, inv: inv.no });
        else if (v === 'Restore invoice') restoreInvoice(program, r, inv.no);
        else if (v === 'Edit payment') onDialog({ kind: 'editPay', id: r.id, inv: inv.no, index: menu.k });
        else if (v === 'Remove payment') removePayment(program, r, inv.no, menu.k!);
      }} /> : null}
    </>
  );
}

/** Preparing: the application and the required documents (`saAppSection`, `saPrepDocsSec`). */
function Preparing({ file, r, person, acts, onReview }: { file: TrackerFile; r: SaRec; person: Person; acts: Acts; onReview: (comments?: boolean) => void }) {
  const D = answersOf(r, person), st = answerStat(D), oc = openComments(r).length, cur = r.pst === 'Active' && r.stg === 'Preparing';
  const hex: Record<string, string> = { Approved: '#057A55', Pending: '#C27803', Rejected: '#E02424', 'Not uploaded': '#6B7280' };
  return (
    <>
      <div className="flex items-center justify-between gap-2 text-sm py-1"><span className="text-grey-600">Status</span>{cur && r.ss ? <Word text={r.ss} /> : <span className="text-green-700 font-medium">Approved</span>}</div>
      {r.ss === 'Fixing' && r.fixNote && cur ? <div className="rounded-lg bg-red-50 border border-red-100 px-3 py-2 text-xs text-red-700 my-1">{r.fixNote}</div> : null}
      <div className="flex items-center justify-between text-sm mt-2"><span className="text-grey-600">Answers</span><span className="font-medium text-grey-1000 tabular-nums">{st.ok} / {st.all} questions</span></div>
      <div className="h-1.5 rounded-full bg-primary-100 mt-1.5 overflow-hidden"><div className="h-full rounded-full bg-primary-1000" style={{ width: `${st.pct}%` }} /></div>
      <div className="mt-2 border-t border-primary-100 pt-1">
        {D.map((s) => {
          const ok = answered(s), iss = openComments(r, s.k).length > 0;
          return (
            <div key={s.k} className="flex items-center gap-2 py-1.5 text-sm">
              <span className="shrink-0">{iss ? <Icon name="v:info" size={16} color="#E02424" /> : ok === s.qs.length ? <Icon name="vx:tick-circle" size={16} color="#0E9F6E" /> : <span className="block w-4 h-4 rounded-full border-2 border-grey-300" />}</span>
              <span className="flex-1 text-grey-800">{s.title}</span><span className="tabular-nums text-grey-600">{ok}/{s.qs.length}</span>
            </div>
          );
        })}
      </div>
      {oc ? <button type="button" className="mt-1 w-full flex items-center justify-between text-sm py-1.5 text-red-600 hover:underline" onClick={() => onReview(true)}><span className="inline-flex items-center gap-1.5"><Icon name="vx:message-text" size={16} color="#E02424" />{oc} unresolved comment{oc > 1 ? 's' : ''}</span><Icon name="v:chevR" size={14} /></button> : null}
      {cur ? <div className="mt-1 border-t border-primary-100 pt-1"><div className="flex items-center justify-between text-sm py-1"><span className="text-grey-600">Last update</span><span className="font-medium text-grey-1000">{r.upd || '—'}</span></div></div> : null}
      <div className="mt-2 pt-2 border-t border-primary-100">
        <div className="text-xs font-semibold text-grey-600 uppercase tracking-wide mb-1">Required documents</div>
        {file.docs.map((d) => {
          const x = r.docs?.[d], s = docLabel(x?.s) as DocumentStatus;
          return (
            <div key={d} className="flex items-center justify-between gap-3 text-sm py-1">
              <span className="text-grey-800 inline-flex items-center gap-2 min-w-0"><LiveDocCell className="!w-7 !h-7" id={r.studentId ?? r.id} name={r.name} doc={d} status={s} at={x?.at} why={s === 'Rejected' ? x?.why : s === 'Approved' ? x?.at : undefined} tip={s === 'Rejected' && x?.why ? `Rejected · ${x.why}` : s === 'Approved' && x?.at ? `Approved · ${x.at}` : s} onSet={(nv, msg) => acts.setDoc(r, d, nv, msg)} /><span className="truncate">{d}</span></span>
              <span className="font-medium shrink-0" style={{ color: hex[s] ?? '#6B7280' }}>{s}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

/** The stage cards, newest first (`stageCards`). */
function stageCards(p: Props, r: SaRec, person: Person): SideProfileCardSpec[] {
  const { program, file, acts, onDialog, onReview } = p;
  const L = STG.filter((s) => !file.hidden.includes(s) && s !== 'Shortlist' && s !== 'Accommodation' && (s !== 'Commission' || hasCom(r)));
  const at = r.pst === 'Exited' ? r.xs || r.stg : r.pst === 'Completed' ? (hasCom(r) ? 'Commission' : 'Join') : r.stg;
  const reached = L.filter((s) => STG.indexOf(s) <= STG.indexOf(at)).reverse();
  const cur = (s: string) => r.pst === 'Active' && s === r.stg;
  const body = (s: string): ReactNode => {
    switch (s) {
      case 'Preparing': return <Preparing file={file} r={r} person={person} acts={acts} onReview={(c) => onReview(r, c)} />;
      case 'Uni Application': return <>
        {r.sub ? <Row label="Submitted">{date(r.sub)}</Row> : null}{r.ch ? <Row label="Channel">{r.ch}</Row> : null}{r.sub ? <Row label="School reference">{r.ref || <Dash />}</Row> : null}
        {r.fee && r.sub ? <Row label="Application fee">{r.fee}{r.feeSt ? ` · ${r.feeSt}` : ''}</Row> : null}{r.respBy ? <Row label="Response expected">{date(r.respBy)}</Row> : null}
        {!r.sub ? <div className="text-sm text-grey-600">Ready to submit to the university.</div> : null}
      </>;
      case 'Offer': return <>
        {r.stg === 'Offer' && r.ss ? <Row label="Status"><Word text={r.ss} /></Row> : null}
        {r.stg === 'Offer' && r.pst === 'Active' ? <>
          {r.waitDate && r.ss === 'Waitlisted' ? <Row label="Review date">{date(r.waitDate)}</Row> : null}
          {r.ss === 'Interview requested' ? <Interview r={r} onEdit={() => onDialog({ kind: 'schedule', id: r.id, reason: 'edit' })} /> : null}
          {r.infoAsk && r.ss === 'More info requested' ? <><Row label="School asked for">{r.infoAsk}</Row>{r.infoDue ? <Row label="Due">{date(r.infoDue)}</Row> : null}</> : null}
        </> : <Row label="Decision">{r.pst === 'Exited' && r.xs === 'Offer' ? <span className="text-red-600">Rejected</span> : <span className="text-green-700">Accepted</span>}</Row>}
        {r.offer ? <Row label="Offer type">{r.offer}</Row> : null}{r.acceptBy ? <Row label="Accept by">{date(r.acceptBy)}</Row> : null}{r.depAmt ? <Row label="Deposit">{r.depAmt}</Row> : null}
        {r.offerFile ? <Row label="Offer letter">{r.offerFile}</Row> : null}{r.pst === 'Exited' && r.xs === 'Offer' && r.rejWhy ? <Row label="Reason">{r.rejWhy}</Row> : null}
      </>;
      case 'Deposit': return <>
        {r.ss === 'Deferral requested' ? <><Row label="Status"><Word text={r.ss} /></Row><Row label="Asked to move to">{r.deferTo || '—'}</Row><Row label="Requested on">{r.deferOn ? date(r.deferOn) : '—'}</Row><Row label="Reason">{r.deferWhy || '—'}</Row></> : null}
        {r.deferAns && r.ss !== 'Deferral requested' ? <Row label="Deferral">{r.deferAns}</Row> : null}
        {r.depNR ? <Row label="Status">Not required</Row> : <><Row label="Amount">{r.dep ? money(r, r.dep) : <Dash />}</Row><Row label="Status">{r.depPaid ? <span className="text-green-700">Paid</span> : 'Due'}</Row>{r.depOn ? <Row label="Paid on">{date(r.depOn)}</Row> : null}</>}
        <Informed program={program} r={r} />
      </>;
      case 'Final Offer': return <>
        {file.hidden.includes('Deposit') ? <Informed program={program} r={r} /> : null}
        {r.finalOn ? <>
          <Row label="Final approval on">{date(r.finalOn)}</Row><Row label="Letter of acceptance">{r.finalFile || <Dash />}</Row>
          {(r.finalDocs2 ?? (r.doc ? [{ type: r.doc, no: r.docNo }] : [])).map((d, i) => <Row key={i} label={d.type}>{d.no || (('file' in d && d.file) ? 'Attached' : '—')}</Row>)}
        </> : <div className="text-sm text-grey-600">Waiting for the final approval from the university.</div>}
      </>;
      case 'Visa': return <VisaSection program={program} r={r} onDialog={onDialog} />;
      case 'Flight': {
        const F = r.fl ?? r.flights ?? {};
        return <>{([['arr', 'Destination flight'], ['ret', 'Return flight']] as const).map(([w, l]) => { const f = F[w]; return <Row key={w} label={l}>{f?.date ? `${date(f.date)}${f.time ? ` · ${time12(f.time)}` : ''}${f.no ? ` · ${f.no}` : ''}` : <Dash />}</Row>; })}</>;
      }
      case 'Join': return <><Row label="Joined">{r.enr ? date(r.enr) : 'Waiting for confirmation'}</Row>{r.stuNo ? <Row label="Student number">{r.stuNo}</Row> : null}{!hasCom(r) ? <Row label="Commission"><span className="text-grey-600 font-normal">No commission</span></Row> : null}</>;
      case 'Commission': return <>
        {r.pst === 'Active' && !r.invs?.length ? <Row label="Status"><Word text={stageWord(r, file.docs) || 'Invoice not created'} /></Row> : r.pst === 'Active' ? <Row label="Status"><Word text={r.ss || ''} /></Row> : null}
        <CommissionSection program={program} r={r} acts={acts} onDialog={onDialog} />
      </>;
      default: return null;
    }
  };
  const cards: SideProfileCardSpec[] = [];
  if (r.pst === 'Exited') cards.push({ name: 'Exit', plain: true, className: '!border-red-200', body: <>
    <Row label="Reason">{r.xr || 'Other'}</Row><Row label="Left at">{stageName(r.xs || r.stg)}</Row>{r.closedOn ? <Row label="Exited on">{date(r.closedOn)}</Row> : null}{r.xn ? <Row label="Note">{r.xn}</Row> : null}
    <div className="mt-2"><NextAction r={r} file={file} acts={acts} /></div>
  </> });
  reached.forEach((s) => cards.push({ name: stageName(s), plain: true, className: cur(s) ? '!border-primary-1000' : undefined, body: <>{body(s)}{cur(s) && s !== 'Preparing' ? <div className="mt-3"><NextAction r={r} file={file} acts={acts} /></div> : null}</> }));
  if (r.pst === 'Active' && !reached.includes(r.stg) && r.stg !== 'Shortlist') cards.unshift({ name: stageName(r.stg), plain: true, className: '!border-primary-1000', body: <><div className="text-sm text-grey-600">No details for this stage yet.</div><div className="mt-3"><NextAction r={r} file={file} acts={acts} /></div></> });
  return cards;
}

/** The status tag's menu (`saPst`): Mark as complete / Mark as exit, or Move back to active. */
function StatusMenu({ r, anchor, onPick, onClose }: { r: SaRec; anchor: HTMLElement; onPick: (k: 'done' | 'exit' | 'back') => void; onClose: () => void }) {
  const [pos, setPos] = useState({ left: -9999, top: 0 });
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!el) return;
    const R = anchor.getBoundingClientRect();
    const left = Math.max(8, Math.min(R.left, window.innerWidth - el.offsetWidth - 8));
    let top = R.bottom + 6;
    if (top + el.offsetHeight > window.innerHeight - 8) top = Math.max(8, R.top - el.offsetHeight - 6);
    setPos({ left, top });
    el.querySelector<HTMLElement>('.pst-o')?.focus({ preventScroll: true });
  }, [el, anchor]);
  useEffect(() => {
    const out = (e: MouseEvent) => { if (el && !el.contains(e.target as Node) && !anchor.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('mousedown', out); document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', key, true); };
  }, [el, anchor, onClose]);
  const list = r.pst === 'Active'
    ? [{ id: 'done' as const, icon: 'vx:tick-circle', c: '#0E9F6E', tone: '', label: 'Mark as complete', help: 'The student joined this school. Commission follows the program setup.' }, { id: 'exit' as const, icon: 'vx:logout', c: '#E02424', tone: 'r', label: 'Mark as exit', help: 'This application stops. You’ll pick a reason.' }]
    : [{ id: 'back' as const, icon: 'vx:rotate-left', c: '#584777', tone: '', label: 'Move back to active', help: 'If the status was set by mistake. The application goes back to the same stage.' }];
  return createPortal(
    <div ref={setEl} className="popover pst-pop" role="menu" aria-label="Application status" style={{ position: 'fixed', zIndex: 320, ...pos }} onClick={(e) => e.stopPropagation()}>
      <div className="pst-h">Status of <b>{r.school}</b> only</div>
      {r.pst !== 'Active' ? <div className="pst-now">{r.pst === 'Exited' ? `Exited · ${r.xr || 'Other'} · left at ${stageName(r.xs || r.stg)}${r.closedOn ? ` · ${date(r.closedOn)}` : ''}` : `Joined ${r.enr ? date(r.enr) : ''}`}</div> : null}
      <div className="pst-l">
        {list.map((x) => <button key={x.id} type="button" role="menuitem" className={clsx('pst-o', x.tone === 'r' && 'is-r')} onClick={() => onPick(x.id)}><Icon name={x.icon} size={20} color={x.c} /><span className="min-w-0 flex-1"><span className="pst-t">{x.label}</span><span className="pst-d">{x.help}</span></span></button>)}
      </div>
    </div>, document.body);
}

interface Props {
  program: string;
  file: TrackerFile;
  people: Record<string, Person>;
  id: string;
  /** The records of the table the panel was opened from, for Previous / Next. */
  ids: string[];
  /** Card to scroll to and ring: a stage name, "int" (the interview) or "comlog" (the commission log). */
  section?: string;
  acts: Acts;
  onDialog: (s: DialogState) => void;
  onReview: (r: SaRec, comments?: boolean) => void;
  onChange: (id: string) => void;
  onClose: () => void;
  onOpenFull: (r: SaRec) => void;
}

export function SaSideProfile(p: Props) {
  const { file, people, id, ids, section, acts, onDialog, onChange, onClose, onOpenFull } = p;
  const copy = useCopyToast();
  useReviewVersion();
  const [lead, setLead] = useState<string | null>(null);
  const [st, setSt] = useState<HTMLElement | null>(null);
  const [order, setOrder] = useState<string[] | null>(null);
  const leadView = lead === id;
  const r = file.rows.find((x) => x.id === id);
  const person = useLeadRecord(r?.studentId ? people[r.studentId] : undefined, r?.studentId);
  const fu = useSideNotes(id, (person?.card.notes ?? { notes: [] }) as SideProfileNotesData);
  const ready = !!person;

  /* a status or commission cell opens the panel on its card, with a short ring (`saSsGo`, `secOpen`) */
  useEffect(() => {
    if (!section || !ready) return undefined;
    const t = window.setTimeout(() => {
      const d = document.querySelector('.pv-drawer');
      const el = d?.querySelector<HTMLElement>(section === 'int' ? '[data-sec="int"]' : section === 'comlog' ? '[data-comlog]' : `[data-card="${section}"]`);
      const card = section === 'comlog' ? el?.closest<HTMLElement>('[data-card]') : el;
      if (!card) return;
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      card.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
      if (!still) card.animate([{ boxShadow: '0 0 0 3px #FECD99' }, { boxShadow: '0 0 0 3px transparent' }], { duration: 1400, easing: 'ease-out' });
    }, 320);
    return () => window.clearTimeout(t);
  }, [id, section, ready]);

  if (!r || !person) return null;
  const mine = file.rows.filter((x) => x.name === r.name).sort(byPrio);
  const at = ids.indexOf(id);
  const cardsLead = leadCards({ ...person.card, name: r.name, notes: fu.notes }, { onCopy: copy.onCopy });
  const pick = (n: string) => cardsLead.filter((c) => c.name === n);
  const cards: SideProfileCardSpec[] = leadView
    ? ['Main Info', 'Application', 'Programs Interested', 'Majors Interested', 'Notes & Tasks', 'Activity Logs'].flatMap(pick)
    : [...pick('Main Info'), ...stageCards(p, r, person), ...pick('Notes & Tasks'), ...pick('Activity Logs')];
  const names = cards.map((c) => c.name);
  const merged = order ? [...order.filter((n) => names.includes(n)), ...names.filter((n) => !order.includes(n))] : names;

  const wait = r._await && r.pst === 'Active';
  const prep = r.pst === 'Active' && r.stg === 'Preparing';
  const ready_ = prepReady(r, file.docs);
  const footer = leadView ? undefined : wait ? (
    <div className="shrink-0 bg-white border-t border-primary-200 px-4 py-3" data-sa-foot="">
      <div className="flex items-center gap-2 w-full">
        <button type="button" className="btn btn-w !h-10 px-4 shrink-0 !text-red-600" onClick={() => onDialog({ kind: 'rejU', id: r.id })}>Reject</button>
        <button type="button" className="btn btn-gr !h-10 px-4 flex-1 min-w-0 whitespace-nowrap" onClick={() => acts.step(r, 'apU')}><Icon name="v:tickCircle" size={18} color="#00B637" />Approve &amp; Start Application</button>
      </div>
    </div>
  ) : prep ? (
    <div className="shrink-0 bg-white border-t border-primary-200 px-4 py-3 flex items-center gap-2" data-sa-foot="">
      <button type="button" className="btn btn-w !h-10 px-3 !text-red-600 shrink-0" onClick={() => onDialog({ kind: 'exit', id: r.id })}>Reject</button>
      <button type="button" className="btn btn-w !h-10 px-3 flex-1 min-w-0 justify-center" onClick={() => p.onReview(r)}><Icon name="vx:document-text" size={18} color="#5B31AA" /><span className="truncate">Review Application</span></button>
      {ready_.ok ? <button type="button" className="btn btn-gr !h-10 px-3 shrink-0" onClick={() => acts.step(r, 'approve')}>Approve and move</button>
        : <Tooltip content={ready_.why}><span className="inline-flex shrink-0" tabIndex={0}><button type="button" className="btn !bg-grey-100 !text-grey-500 !border-grey-100 !h-10 px-3 cursor-not-allowed" disabled aria-label={`Approve and move — ${ready_.why}`}>Approve and move</button></span></Tooltip>}
      <button type="button" className="iconbtn !w-10 !h-10 !rounded-lg shrink-0" aria-label="More actions" aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); acts.menu(r, e.currentTarget); }}><Icon name="v:kebab" size={18} /></button>
    </div>
  ) : undefined;

  return (
    <>
      <SideProfile
        kind="participant" name={r.name} code={r.code} email={person.email} phone={person.phone} assigned={r.assigned || null} wideMajor={leadView ? undefined : r.major}
        status={r.pst} exit={r.pst === 'Exited' ? { reason: 'other', other: r.xr || 'Other', label: r.xr || 'Other' } : null} withdrawalRequested={!!r.wreq} statusHidden={leadView} statusMenuOpen={!!st} onOpenStatusMenu={(a) => setSt(st ? null : a)}
        participant={{ program: r.program, stage: stageName(r.stg) }}
        stageLine={r.pst === 'Exited' ? { label: 'Left at', value: stageName(r.xs || r.stg) } : r.pst === 'Completed' ? { label: 'Joined', value: r.enr ? date(r.enr) : '—' } : undefined}
        leadOf={person.lead.status || person.lead.rank ? { status: person.lead.status ?? '', rank: person.lead.rank ?? '' } : undefined}
        programs={mine.map((u) => ({ id: u.id, label: `${shortSchool(u.school)} · ${u.major}`, tip: `Priority ${u.prio} · ${u.major} · ${u.school}` }))}
        currentProgramId={r.id} leadTag={{ selected: leadView, onSelect: () => setLead(id) }} onProgramSelect={(n) => { setLead(null); if (n !== id) onChange(n); }}
        position={at + 1} total={ids.length} cards={cards} order={merged} onOrderChange={setOrder}
        banner={!leadView && r.wreq && r.pst === 'Active' ? <WithdrawalBanner side at={r.wreq.at} why={r.wreq.why} onAccept={() => acts.step(r, 'wAccept')} onReject={() => onDialog({ kind: 'wReject', id: r.id })} /> : undefined}
        footer={footer}
        onNav={(d) => { const n = ids[at + d]; if (n) onChange(n); }} onClose={onClose} onOpenFull={() => onOpenFull(r)} onOpenCard={() => onOpenFull(r)}
        onSendMessage={() => toast(`Message ${r.name} — not part of this flow`)} onAssignedChange={(v) => acts.assign(r, v ?? '')} onCopy={copy.onCopy}
      />
      {fu.ui}
      {st ? <StatusMenu r={r} anchor={st} onClose={() => setSt(null)} onPick={(k) => {
        setSt(null);
        if (k === 'done') onDialog({ kind: 'join', id: r.id });
        else if (k === 'exit') onDialog({ kind: 'exit', id: r.id });
        else if (r.pst === 'Exited') acts.step(r, 'rejoin');
        else apply(p.program, r, { pst: 'Active', stg: 'Join', status: 'Confirmed', detail: 'Waiting for join confirmation' }, `${r.name}: back to active · Join`);
      }} /> : null}
      {copy.toast}
    </>
  );
}

