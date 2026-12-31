import { RankTag } from '@/components/atoms/RankTag';
import { FieldEditor } from '@/components/molecules/FieldEditor';
import { useEffect, useMemo, useState } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { participantCards, type ParticipantCardsData } from '@/components/organisms/SideProfile/sections';
import type { ExitRecord, ProgramStatus, WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag';
import { WithdrawalBanner } from '@/components/molecules/WithdrawalBanner';
import { LeadPeek } from './LeadPeek';
import { useLeadName } from './leadNames';
import { useProgramTabs } from './programTabs';
import { ParticipantStatusMenu } from '@/components/molecules/ParticipantStatusMenu';
import { useCopyToast } from './useCopyToast';
import { useAppStatusMenu } from './useAppStatusMenu';
import { useSideNotes } from './useSideNotes';
import { PeekChat } from './PeekChat';
import { useAssign } from './useAssign';
import { profileHash } from './profileTab';
import { usePaxRecord, requestStatus, slugOf } from '@crm/shared/status/paxStatus';
import type { ProgramRecord } from '@crm/shared/status/useStatusFlow';
import { useResource, type ResourceKey } from '@crm/data';
import { VisaSection } from '@/components/organisms/VisaDialogs';
import { InvoiceLog } from '@/components/organisms/InvoiceLog';
import { LedgerPill } from '@/utils/ledgerPill';
import { openAddPayment, openInvoiceMenu, openPaymentMenu } from '@crm/shared/ledger/LedgerHost';
import { ceOn, ledgerOf, refundPill, useLedger } from '@crm/shared/ledger/store';
import type { VisaRecord } from '@/utils/visa';
import { EMPTY_VISA, useVisaRecords } from '@crm/shared/visa/store';
import { visaCommand } from '@crm/shared/visa/VisaHost';
import { Toast } from '@/components/molecules/Toast';
import { editPax, restorePax, usePaxEdits, DD_FIELDS } from '@crm/shared/status/paxEdits';
import { usePlEdits } from '@crm/shared/placements/status';
import { PlacementStatusCell } from '@crm/shared/placements/PlacementStatusCell';
import { ScheduleAppointmentDrawer } from '@/components/organisms/ScheduleAppointmentDrawer';
import { useQueryClient } from '@tanstack/react-query';
import { resourceKey } from '@crm/data';
import { toast } from '@crm/shared/toast/toast';

const LEAD_STATUSES = ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'];
const LEAD_RANKS = ['Hot', 'Warm', 'Cold'];
type LeadLite = { id: string; email: string; status: string; rank: string };
type LeadProfiles = { rows: Record<string, { h: { email: string; status: string; rank: string }; c: { enrolledIn?: string[] } }> };

/** `ce-profiles__<program>` (`packages/mocks/scripts/extract-ce-profiles.py`): header fields and card data of every participant of a Cultural Exchange program. */
interface ProfilesFile {
  program: string;
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; partner: string; program: string; stage: string; pstat: string; exit: ExitRecord | null; arch: boolean; wreq: WithdrawalRequest | null; done?: { at: string; by: string } | null }; c: ParticipantCardsData }>;
}
export { slugOf };

type Rec = ProfilesFile['rows'][string];
const fmtD = (v: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; const d = new Date(`${v}T00:00`); return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`; };

/** Opened from the lead's side profile (13 Dec): the tags are Lead + the lead's programs; Lead goes back to the lead view, a program tag opens that program's record. */
export interface LeadLink { programs: string[]; onLead: () => void; onProgram: (program: string) => void }

/** The participant side panel (`pvHtml`, kind `pax`) of a Cultural Exchange record: header, the twelve cards, the status menu (Complete / Exit / Move back / Archive, with Undo), Previous / Next over `ids`, Close. */
export function ParticipantPeek({ program, id, ids, onChange, onClose, as, lead, focusVisa, focusPayments, focusPlacements }: {
  /** Scroll to the Visa Info card and ring it (opened from a Visa status cell). */ focusVisa?: number; /** Same for the Payments card (opened from an Invoice cell). */ focusPayments?: number; /** Same for the Placements card (opened from an approved Placement status). */ focusPlacements?: number; program: string; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void; /** A lead enrolled in this program with no participant record yet: shown on a copy of a record (prototype `leadPaxEnsure`). */ as?: { name: string; email: string; phone: string; stage: string }; lead?: LeadLink }) {
  const file = useResource(`ce-profiles__${slugOf(program)}` as ResourceKey);
  const base = (file.data as unknown as ProfilesFile | undefined)?.rows[id];
  const rec = base && as ? ({ ...base, h: { ...base.h, ...as, program } as Rec['h'], c: Object.fromEntries(Object.entries(base.c).map(([k, v]) => [k, k === 'name' ? as.name : k === 'email' ? as.email : k === 'phone' ? as.phone : v])) as Rec['c'] }) : base;
  if (!rec) return null;
  /* keyed by id: the panel of each record starts from its saved status while it walks Previous / Next */
  return <Panel key={id} rec={rec} id={id} ids={ids} onChange={onChange} onClose={onClose} link={lead} focusVisa={focusVisa} focusPayments={focusPayments} focusPlacements={focusPlacements} ledger={!as} />;
}

function Panel({ rec, id, ids, onChange, onClose, link, focusVisa, focusPayments, focusPlacements, ledger }: { rec: Rec; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void; link?: LeadLink; focusVisa?: number; focusPayments?: number; focusPlacements?: number; /** The record's own invoices (not for a lead shown on a copy of a record). */ ledger: boolean }) {
  const h = rec.h;
  const { ready } = useLedger();
  const invoiced = ledger && ready && ceOn(id);
  const copy = useCopyToast();
  const [chat, setChat] = useState(false) /* Send message: the chat panel beside the side profile */;
  /* building a ledger can give an exited record to the signed-in admin (prototype sample data) */
  const asg = useAssign(h.program, id, (invoiced ? ledgerOf(id)?.rec.assigned : undefined) ?? (h.assigned || null));
  const ed = usePaxEdits(h.program)[id];
  const [dd, setDd] = useState<{ f: 'gender' | 'eng'; el: HTMLElement } | null>(null) /* Gender / English level drop-down (prototype `fcEdit`) */;
  const [ddToast, setDdToast] = useState<{ text: string; undo: () => void } | null>(null);
  const [ageEl, setAgeEl] = useState<HTMLElement | null>(null) /* Age: date of birth calendar */;
  const [scrEl, setScrEl] = useState<HTMLElement | null>(null) /* Screening Interviews: date (prototype `fc` screen) */;
  const fu = useSideNotes(id, rec.c.notes, undefined, (w) => { editPax(h.program, id, { updWhat: w }); });
  const app = useAppStatusMenu(h.program, id, rec.c.application?.status, h.name, h.partner);
  const lpEarly = useResource('lead-profiles' as ResourceKey);
  const lpEarlyId = Object.entries((lpEarly.data as unknown as LeadProfiles | undefined)?.rows ?? {}).find(([k, v]) => k.startsWith('L') && v.h.email === h.email)?.[0];
  const leadNameEarly = useLeadName(lpEarlyId) /* the lead was renamed in this session: its participant record follows (prototype `setName`) */;
  const plEdit = usePlEdits(h.program)[id]?.e;
  const pv = plEdit?.pv ?? rec.c.pv;
  const cards = useMemo(() => participantCards({ ...rec.c, pv, name: leadNameEarly ?? h.name, screening: ed?.screen !== undefined ? { ...(rec.c.screening ?? {}), date: fmtD(String(ed.screen)) } as typeof rec.c.screening : rec.c.screening, application: rec.c.application && app.status ? { ...rec.c.application, status: app.status } : rec.c.application, dob: (ed?.dob ?? (rec.c as { dob?: string }).dob) as string, notes: fu.notes, gender: ed?.gender ?? rec.c.gender, english: ed?.english ?? rec.c.english }, { placementCell: rec.c.pv ? <PlacementStatusCell program={h.program} id={id} name={h.name} base={rec.c.pv} /> : undefined, onCopy: copy.onCopy, onAppStatus: app.onAppStatus, appStatusTip: app.tip, /* the empty cards' add buttons open the card on the full profile (`pvGo`) */ onCreateResume: () => { window.location.hash = profileHash(id, 'Resume'); }, onAddPlacement: () => { window.location.hash = profileHash(id, 'Placements'); }, onAddAppointment: () => { window.location.hash = profileHash(id, 'Appointments'); }, onAddFlight: () => { window.location.hash = profileHash(id, 'Flights info'); }, onOpenField: (f, el) => { if (f === 'gender' || f === 'eng') setDd({ f, el }); else if (f === 'age') setAgeEl(el); else if (f === 'screen') setScrEl(el); } }), [rec, ed, fu.notes, app.status, leadNameEarly, pv]); // eslint-disable-line react-hooks/exhaustive-deps
  const visa = useVisaRecords(rec.h.program)?.[id] ?? (rec as { visa?: VisaRecord }).visa ?? EMPTY_VISA;
  const withVisaCard = cards.map((c) => (c.name === 'Visa Info' ? { ...c, body: <VisaSection record={visa} onUnlock={() => visaCommand(rec.h.program, id, 'unlock')} onAction={() => visaCommand(rec.h.program, id, 'next')}
    onEdit={(v) => visaCommand(rec.h.program, id, { edit: v })} onDelete={(v) => visaCommand(rec.h.program, id, { delete: v })} onAddNote={() => visaCommand(rec.h.program, id, 'note')} /> } : c.name === 'Payments' && invoiced ? { ...c, body: <InvoiceLog invoices={ledgerOf(id)!.inv} onInvoiceMenu={(i, el) => openInvoiceMenu(id, i.no, el)} onPaymentMenu={(p, el) => openPaymentMenu(id, p.no, el)} onAddPayment={(i) => openAddPayment(id, i.no)} /> } : c));
  useEffect(() => {
    if (!focusPlacements) return undefined;
    let n = 0, t = 0, off = 0;
    let ringed: HTMLElement | null = null;
    const go = () => {
      const c = document.querySelector<HTMLElement>('[data-card="Placements"]');
      if (!c) { if (n++ < 20) t = window.setTimeout(go, 60); return; }
      c.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      ringed = c;
      c.classList.add('ring-2', 'ring-primary-300');
      off = window.setTimeout(() => c.classList.remove('ring-2', 'ring-primary-300'), 1400);
    };
    t = window.setTimeout(go, 120);
    return () => { clearTimeout(t); clearTimeout(off); ringed?.classList.remove('ring-2', 'ring-primary-300'); };
  }, [focusPlacements]);
  useEffect(() => {
    if (!focusPayments) return undefined;
    let n = 0, t = 0, off = 0;
    let ringed: HTMLElement | null = null;
    const go = () => {
      const c = document.querySelector('[data-celog]')?.closest<HTMLElement>('[data-card]');
      if (!c) { if (n++ < 20) t = window.setTimeout(go, 60); return; }
      c.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      ringed = c;
      c.classList.add('ring-2', 'ring-primary-300');
      off = window.setTimeout(() => c.classList.remove('ring-2', 'ring-primary-300'), 1400);
    };
    t = window.setTimeout(go, 120);
    return () => { clearTimeout(t); clearTimeout(off); ringed?.classList.remove('ring-2', 'ring-primary-300'); };
  }, [focusPayments]);
  useEffect(() => {
    if (!focusVisa) return undefined;
    let n = 0, t = 0;
    const go = () => {
      const c = document.querySelector<HTMLElement>('[data-card="Visa Info"]');
      if (!c) { if (n++ < 20) t = window.setTimeout(go, 60); return; }
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      c.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      c.animate?.([{ boxShadow: '0 0 0 3px #FECD99' }, { boxShadow: '0 0 0 3px #FECD99', offset: 0.7 }, { boxShadow: '0 0 0 0 rgba(254,205,153,0)' }], { duration: 1400, easing: 'ease-out' });
    };
    t = window.setTimeout(go, 120);
    return () => clearTimeout(t);
  }, [focusVisa]);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const base: ProgramRecord = { id, name: h.name, program: h.program, stage: h.stage, status: h.pstat as ProgramStatus, exit: h.exit, done: h.done ?? null, archived: h.arch, withdrawalRequest: h.wreq };
  const r = usePaxRecord(h.program, id) ?? base /* saved in this session: the table rows, tabs and counters read the same record */;
  const i = Math.max(0, ids.indexOf(id));
  /* the participant came from a lead (prototype `pvLeadOf`, matched by e-mail): the lead Status • Rank row and one program tag per enrolled program (`pvTabs`) */
  const qc = useQueryClient();
  const leads = useResource('leads');
  const lp = useResource('lead-profiles' as ResourceKey);
  const lpRows = (lp.data as unknown as LeadProfiles | undefined)?.rows ?? {};
  /* a record is only linked to a lead enrolled in its program (prototype `linkLead`); a panel opened from a lead keeps its link */
  const lpId = Object.keys(lpRows).find((k) => k.startsWith('L') && lpRows[k].h.email === h.email
    && (!!link || (((leads.data ?? []) as unknown as { id: string; progs?: string[] }[]).find((x) => x.id === k)?.progs ?? lpRows[k].c.enrolledIn ?? []).includes(h.program)));
  const leadRow = ((leads.data ?? []) as unknown as LeadLite[]).find((x) => x.id === lpId);
  const leadOf = lpId ? { status: leadRow?.status ?? lpRows[lpId].h.status, rank: leadRow?.rank ?? lpRows[lpId].h.rank } : undefined;
  const enrolledIn = lpId ? lpRows[lpId].c.enrolledIn ?? [] : [];
  const progTabs = enrolledIn.length ? (enrolledIn.includes(h.program) ? enrolledIn : [h.program, ...enrolledIn]).map((p) => ({ id: p, label: p })) : undefined;
  const [prog, setProg] = useState(h.program);
  const leadName = leadNameEarly;
  /* 13 Dec / 13 Dec 19:44 (prototype `pvLead`): a participant who has a lead gets the "Lead" tag first; it shows the lead's own side profile, the program tag comes back here */
  const [leadOn, setLeadOn] = useState(false);
  const [leadMenu, setLeadMenu] = useState<{ field: 'status' | 'rank'; el: HTMLElement } | null>(null);
  const setLeadField = (field: 'status' | 'rank', v: string) => {
    if (!lpId || !leadOf || leadOf[field] === v) return;
    const key = resourceKey('leads');
    const old = qc.getQueryData(key);
    qc.setQueryData<LeadLite[]>(key, (rs) => rs?.map((x) => (x.id === lpId ? { ...x, [field]: v } : x)));
    toast(`${field === 'status' ? 'Status' : 'Rank'} changed to ${v}`, () => qc.setQueryData(key, old));
  };
  const uni = useProgramTabs(leadName ?? h.name, link ? link.programs : progTabs?.map((t) => t.id) ?? []);
  const tags = uni.tabs.length ? uni.tabs : undefined;
  /* a university tag opens that application from a lead's panel; on a participant table it does nothing (prototype fault: its handler throws) */
  const onTag = link ? (p: string) => link.onProgram(p) : (p: string) => { if (!p.startsWith('uni:')) setProg(p); };
  useEffect(() => { if (r.deleted) onClose(); }, [r.deleted]); // eslint-disable-line react-hooks/exhaustive-deps
  if (leadOn && lpId && !link) return <LeadPeek id={lpId} ids={[lpId]} onChange={() => undefined} onClose={onClose} back={{ program: h.program, onBack: () => setLeadOn(false) }} />;
  const leadTag = link ? { selected: false, onSelect: link.onLead } : lpId ? { selected: false, onSelect: () => setLeadOn(true) } : undefined;
  return (
    <>
      <SideProfile kind="participant" name={leadName ?? h.name} code={h.code} email={h.email} phone={h.phone} assigned={asg.assigned} onAssignedChange={asg.onChange} partner={h.partner}
        status={r.status} statusExtra={r.status === 'Exited' && invoiced && refundPill(id) ? <LedgerPill status={refundPill(id)} /> : undefined} exit={r.exit} archived={r.archived} withdrawalRequested={!!r.withdrawalRequest} statusMenuOpen={!!menu} onOpenStatusMenu={setMenu}
        participant={{ program: prog, stage: h.stage }} leadOf={leadOf} programs={tags} programsMax={uni.max} leadTag={leadTag} currentProgramId={link ? h.program : prog} onProgramSelect={onTag} onOpenLeadField={(field, el) => setLeadMenu({ field, el })} position={i + 1} total={ids.length} cards={withVisaCard}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = `#profile/${id}`; }} onOpenCard={(card) => { window.location.hash = profileHash(id, card); }} onSendMessage={() => setChat((c) => !c)} chatOpen={chat} onCopy={copy.onCopy}
        banner={r.withdrawalRequest && r.status === 'Active' ? <WithdrawalBanner side at={r.withdrawalRequest.at} why={r.withdrawalRequest.why} onAccept={() => requestStatus(r, 'wAccept')} onReject={() => requestStatus(r, 'wReject')} /> : undefined} />
      {menu ? <ParticipantStatusMenu open anchor={menu} status={r.status} program={r.program} exit={r.exit} done={r.done} archived={r.archived} withdrawalRequest={r.withdrawalRequest} onClose={() => setMenu(null)} onSelect={(a) => requestStatus(r, a)} /> : null}
      {chat ? <PeekChat id={id} name={h.name} assigned={h.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {ageEl ? <FieldEditor type="date" label="Age" age hint="Date of birth" anchor={ageEl} value={String(ed?.dob ?? (rec.c as { dob?: string }).dob ?? '')} onCancel={() => setAgeEl(null)}
        onSave={(v) => { setAgeEl(null); const prev = editPax(h.program, id, { dob: String(v ?? '') }); setDdToast({ text: 'Age updated', undo: () => restorePax(h.program, id, prev) }); }} /> : null}
      {scrEl ? (() => { const has = !!(ed?.screen ?? rec.c.screening?.date); return (
        <ScheduleAppointmentDrawer open title={has ? 'Reschedule screening interview' : 'Schedule screening interview'} submitLabel={has ? 'Save' : 'Schedule'} values={{ date: /^\d{4}-/.test(String(ed?.screen ?? '')) ? String(ed?.screen) : '' }} onClose={() => setScrEl(null)}
          onSubmit={(v) => { setScrEl(null); const prev = editPax(h.program, id, { screen: v.date }); setDdToast({ text: has ? 'Screening interview updated' : 'Screening interview scheduled', undo: () => restorePax(h.program, id, prev) }); }} />); })() /* prototype `fcOpen` screen → `siDlg`: the screening interview is an appointment */ : null}
      {dd ? (() => { const d = DD_FIELDS[dd.f]; const cur = (ed?.[d.key] ?? rec.c[d.key === 'gender' ? 'gender' : 'english']) as string | undefined; return (
        <FieldEditor type="dd" anchor={dd.el} label={d.label} options={d.opts} search={false} value={cur ?? ''} onCancel={() => setDd(null)}
          onSave={(x) => { setDd(null); const v = String(x ?? ''); if (v === (cur ?? '')) return; const prev = editPax(h.program, id, { [d.key]: v }); setDdToast({ text: `${d.label} updated`, undo: () => restorePax(h.program, id, prev) }); }} />); })() : null}
      {ddToast ? <Toast message={ddToast.text} open autoClose onUndo={() => { ddToast.undo(); setDdToast(null); }} onClose={() => setDdToast(null)} /> : null}
      {leadMenu && leadOf ? <FieldEditor type="single" anchor={leadMenu.el} label={leadMenu.field === 'status' ? 'Status' : 'Ranks'} options={leadMenu.field === 'status' ? LEAD_STATUSES : LEAD_RANKS} search={leadMenu.field === 'status' ? undefined : false} renderOption={leadMenu.field === 'rank' ? (o: string) => <RankTag value={o as 'Hot' | 'Warm' | 'Cold'} /> : undefined} value={leadOf[leadMenu.field] || null} onCancel={() => setLeadMenu(null)} onSave={(v) => { setLeadMenu(null); setLeadField(leadMenu.field, String(v ?? '')); }} /> : null}
      {app.ui}
      {fu.ui}
      {asg.toast}
      {copy.toast}
    </>
  );
}
