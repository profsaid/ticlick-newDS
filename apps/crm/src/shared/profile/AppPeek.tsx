import { linkRecord } from '@crm/shared/profile/ProfileTags';
import { useMemo, useState } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { participantCards, type ParticipantCardsData } from '@/components/organisms/SideProfile/sections';
import { useCopyToast } from './useCopyToast';
import { useAppStatusMenu } from './useAppStatusMenu';
import { useFollowUpDone } from './useFollowUpDone';
import { PeekChat } from './PeekChat';
import { useAssign } from './useAssign';
import { profileHash } from './profileTab';
import { useResource, type ResourceKey } from '@crm/data';
import { slugOf } from '@crm/shared/status/paxStatus';
import { usePlEdits } from '@crm/shared/placements/status';
import { PlacementStatusCell } from '@crm/shared/placements/PlacementStatusCell';
import { useQueryClient } from '@tanstack/react-query';
import { resourceKey } from '@crm/data';
import { InvoiceLog } from '@/components/organisms/InvoiceLog';
import { FieldEditor } from '@/components/molecules/FieldEditor';
import { RankTag } from '@/components/atoms/RankTag';
import { openAddPayment, openInvoiceMenu, openPaymentMenu } from '@crm/shared/ledger/LedgerHost';
import { ceOn, ledgerOf, useLedger } from '@crm/shared/ledger/store';
import { toast } from '@crm/shared/toast/toast';
import { LeadPeek } from './LeadPeek';
import { openUniTag, useProgramTabs } from './programTabs';

const CE_PROGRAMS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai'];
const LEAD_STATUSES = ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'];
const LEAD_RANKS = ['Hot', 'Warm', 'Cold'];
type LeadLite = { id: string; email: string; status: string; rank: string; progs?: string[] };
type LeadProfiles = { rows: Record<string, { h: { email: string; status: string; rank: string }; c: { enrolledIn?: string[] } }> };

/** `ce-app-profiles__<program>` (`packages/mocks/scripts/extract-ce-app-profiles.py`): header fields and card data of every application row (`CA…`) of a Cultural Exchange program. */
interface AppProfilesFile {
  program: string;
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; partner: string; program: string; stage: string }; c: ParticipantCardsData }>;
}
type Rec = AppProfilesFile['rows'][string];

/** The side panel of an application row (`pvHtml`, kind `app`: Applications and All Participants): the participant panel without the status tag, with the stage bar and a read-only Main Info. Previous / Next over `ids`, Close. */
export function AppPeek({ program: shown, id, ids, onChange, onClose }: { program: string; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  /* All Participants walks every program's applications: the record's own program follows from its number (prototype `S.T.ceApps`, ten programs in turn) */
  const n = /^CA(\d+)$/.exec(id);
  const program = n ? CE_PROGRAMS[Number(n[1]) % CE_PROGRAMS.length] : shown;
  const file = useResource(`ce-app-profiles__${slugOf(program)}` as ResourceKey);
  const rec = (file.data as unknown as AppProfilesFile | undefined)?.rows[id];
  if (!rec) return null;
  return <Panel key={id} rec={rec} id={id} ids={ids} onChange={onChange} onClose={onClose} />;
}

function Panel({ rec, id, ids, onChange, onClose }: { rec: Rec; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  linkRecord(id);
  const h = rec.h;
  const copy = useCopyToast();
  const [chat, setChat] = useState(false) /* Send message: the chat panel beside the side profile */;
  const asg = useAssign('app', id, h.assigned || null);
  const fu = useFollowUpDone(id, rec.c.notes);
  const app = useAppStatusMenu(h.program, id, rec.c.application?.status, h.name, h.partner);
  const plEdit = usePlEdits(h.program)[id]?.e;
  const cards = useMemo(() => participantCards({ ...rec.c, name: h.name, pv: plEdit?.pv ?? rec.c.pv, notes: fu.notes, application: rec.c.application && app.status ? { ...rec.c.application, status: app.status } : rec.c.application }, { placementCell: rec.c.pv ? <PlacementStatusCell program={h.program} id={id} name={h.name} base={rec.c.pv} /> : undefined, onCopy: copy.onCopy, onAppStatus: app.onAppStatus, appStatusTip: app.tip, /* the empty cards' add buttons open the card on the full profile (`pvGo`) */ onCreateResume: () => { window.location.hash = profileHash(id, 'Resume'); }, onAddPlacement: () => { window.location.hash = profileHash(id, 'Placements'); }, onAddAppointment: () => { window.location.hash = profileHash(id, 'Appointments'); }, onAddFlight: () => { window.location.hash = profileHash(id, 'Flights info'); } }), [rec, fu.notes, app.status, app.tip, plEdit]); // eslint-disable-line react-hooks/exhaustive-deps
  const i = Math.max(0, ids.indexOf(id));
  /* the record came from a lead (13 Dec, prototype `linkLead`: same e-mail, enrolled in this program): lead Status • Rank, the "Lead" tag and one tag per program */
  const qc = useQueryClient();
  const leads = useResource('leads');
  const lp = useResource('lead-profiles' as ResourceKey);
  const lpRows = (lp.data as unknown as LeadProfiles | undefined)?.rows ?? {};
  const lpId = Object.keys(lpRows).find((k) => k.startsWith('L') && lpRows[k].h.email === h.email);
  const leadRow = ((leads.data ?? []) as unknown as LeadLite[]).find((x) => x.id === lpId);
  const progs = lpId ? leadRow?.progs ?? lpRows[lpId].c.enrolledIn ?? [] : [];
  const linked = !!lpId && progs.includes(h.program);
  const leadOf = linked ? { status: leadRow?.status ?? lpRows[lpId!].h.status, rank: leadRow?.rank ?? lpRows[lpId!].h.rank } : undefined;
  const uni = useProgramTabs(h.name, linked ? progs : []);
  const [view, setView] = useState<string | null>(null) /* the Lead tag or another program's tag */;
  const [leadMenu, setLeadMenu] = useState<{ field: 'status' | 'rank'; el: HTMLElement } | null>(null);
  const setLeadField = (field: 'status' | 'rank', v: string) => {
    if (!lpId || !leadOf || leadOf[field] === v) return;
    const key = resourceKey('leads');
    const old = qc.getQueryData(key);
    qc.setQueryData<LeadLite[]>(key, (rs) => rs?.map((x) => (x.id === lpId ? { ...x, [field]: v } : x)));
    toast(`${field === 'status' ? 'Status' : 'Rank'} changed to ${v}`, () => qc.setQueryData(key, old));
  };
  const { ready } = useLedger();
  const withLedger = ready && ceOn(id) ? cards.map((c) => (c.name === 'Payments' ? { ...c, body: <InvoiceLog invoices={ledgerOf(id)!.inv} onInvoiceMenu={(n, el) => openInvoiceMenu(id, n.no, el)} onPaymentMenu={(p, el) => openPaymentMenu(id, p.no, el)} onAddPayment={(n) => openAddPayment(id, n.no)} /> } : c)) : cards;
  if (view && lpId) return <LeadPeek key={view} id={lpId} ids={[lpId]} start={view === 'lead' ? undefined : view} onChange={() => undefined} onClose={onClose} back={{ program: h.program, onBack: () => setView(null) }} />;
  return (
    <>
      <SideProfile kind="participant" statusHidden name={h.name}
        leadOf={leadOf} leadTag={linked ? { selected: false, onSelect: () => setView('lead') } : undefined} programs={uni.tabs.length ? uni.tabs : undefined} programsMax={uni.max} currentProgramId={h.program}
        onProgramSelect={(p) => { if (openUniTag(p)) { onClose(); return; } if (p !== h.program) setView(p); }} onOpenLeadField={(field, el) => setLeadMenu({ field, el })} code={h.code} email={h.email} phone={h.phone} assigned={asg.assigned} onAssignedChange={asg.onChange} partner={h.partner}
        participant={{ program: h.program, stage: h.stage }} position={i + 1} total={ids.length} cards={withLedger}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = `#profile/${id}`; }} onOpenCard={(card) => { window.location.hash = profileHash(id, card); }} onSendMessage={() => setChat((c) => !c)} chatOpen={chat} onCopy={copy.onCopy} />
      {chat ? <PeekChat id={id} name={h.name} assigned={h.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {leadMenu && leadOf ? <FieldEditor type="single" anchor={leadMenu.el} label={leadMenu.field === 'status' ? 'Status' : 'Ranks'} options={leadMenu.field === 'status' ? LEAD_STATUSES : LEAD_RANKS} search={leadMenu.field === 'status' ? undefined : false} renderOption={leadMenu.field === 'rank' ? (o: string) => <RankTag value={o as 'Hot' | 'Warm' | 'Cold'} /> : undefined} value={leadOf[leadMenu.field] || null} onCancel={() => setLeadMenu(null)} onSave={(v) => { setLeadMenu(null); setLeadField(leadMenu.field, String(v ?? '')); }} /> : null}
      {app.ui}
      {fu.ui}
      {asg.toast}
      {copy.toast}
    </>
  );
}
