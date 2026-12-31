import { undoToast } from '@crm/shared/toast/toast';
// Page `ParticipantProfile` — one component per state; ../routes.ts says which one each route renders.
import { toast as showToast } from '@crm/shared/toast/toast';
import { DocumentsTab } from '@/components/organisms/DocumentsTab';
import { ResumeTab } from '@/components/organisms/ResumeTab';
import { AppointmentsTab } from '@/components/organisms/AppointmentsTab';
import { PaymentsTab } from '@/components/organisms/PaymentsTab';
import { ActivityLogsTab } from '@/components/organisms/ActivityLogsTab';
import { PP_APPTS, PP_DOCS_OTHER, PP_DOCS_REQUIRED, PP_INVOICES, PP_LOG_PERIODS, PP_RESUME } from '@crm/shared/profile/ppSamples';
import { useState } from 'react';
import { ProfilePage } from '@/components/templates/ProfilePage';
import { Icon } from '@/components/atoms/Icon';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { ProgramPopover } from '@/components/molecules/ProgramSwitcher';
import { CopyText } from '@/components/molecules/CopyText';
import { StagesTab } from '@/components/organisms/StagesTab';
import { PlacementsTab } from '@/components/organisms/PlacementsTab';
import { FlightInfoTab } from '@/components/organisms/FlightInfoTab';
import { VisaInfoTab } from '@/components/organisms/VisaInfoTab';
import { NotesTasksTab } from '@/components/organisms/NotesTasksTab';
import { NextFollowUpDialog } from '@/components/organisms/NextFollowUpDialog';
import { Toast } from '@/components/molecules/Toast';
import { ParticipantStatusMenu } from '@/components/molecules/ParticipantStatusMenu';
import { PARTICIPANT_PROFILE_TABS } from '@/components/molecules/ProfileTabs';
import { WithdrawalBanner } from '@/components/molecules/WithdrawalBanner';
import { ProfileTags } from '@crm/shared/profile/ProfileTags';
import { APPLICATION_STATUS_ITEMS, applicationStatusLabel, applicationStatusOfLabel, applicationStatusTip, type ApplicationStatus } from '@/components/molecules/ApplicationStatusCell';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { ChannelActions, AddLabel, Assignee, InfoGrid, Initials, NextFollowUp, ProgramWithStatus } from '@/components/templates/ProfilePage/parts';
import { labelPills } from '@crm/shared/table/useBulkActions';
import { useStatusFlow, type ProgramRecord } from '@crm/shared/status/useStatusFlow';
import { LedgerPill } from '@/utils/ledgerPill';
import { ceOn, refundState, useLedger } from '@crm/shared/ledger/store';
import { useResource, type ResourceKey } from '@crm/data';
import { programOfPax, useProgram } from '@crm/shared/program/useProgram';
import { slugOf, usePaxRecord } from '@crm/shared/status/paxStatus';
import { usePaxEdits, editPax, restorePax } from '@crm/shared/status/paxEdits';
import type { ParticipantCardsData } from '@/components/organisms/SideProfile/sections';

const CE_APP_PROGRAMS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai'];
const MAIN = { key: 'pmain', title: 'Main Information', fields: [
  { label: 'Full Name', value: 'Omar Khaled' }, { label: 'Email', value: <CopyText value="omar.khaled@mail.com" label="Email" /> }, { label: 'Phone Number', value: <CopyText value="+20 1044331656" label="Phone number" /> }, { label: 'Whatsapp Number', value: <CopyText value="+20 1044331656" label="WhatsApp number" /> },
  { label: 'Date of Birth', value: '12 Dec 1991' }, { label: 'Gender', value: 'Male' }, { label: 'English Level', value: 'Beginner' }] };
const PERS = { key: 'ppers', title: 'Personal Information', fields: [{ label: 'Nationality', value: 'Egypt' }, { label: 'Country of Residence', value: 'Egypt' }, { label: 'City', value: 'Cairo' }] };
const NOTES = [
  { id: 'n1', author: 'Ahmad Al-Mashaikh', at: '22 Nov 2026', text: 'Asked about the visa interview dates — follow up on Thursday.' },
  { id: 'n2', author: 'Mohamed Saeed', at: '17 Nov 2026', text: 'Missing passport copy.' },
  { id: 'n3', author: 'Ahmad Al-Mashaikh', at: '9 Oct 2026', text: 'Prefers a program that starts in summer.' },
];
/** What the full profile reads from a participant of `ce-profiles__<program>` (the row the prototype's `pgProfile` is built from). */
export interface LiveProfile { id: string; code: string; email: string; phone: string; assigned: string; partner: string; c: ParticipantCardsData; /** An Applications / All Participants record. */ app?: boolean; eng?: string; gender?: string; start?: string; end?: string }
const initialsOf = (n: string) => n.split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const PX0: ProgramRecord = { name: 'Omar Khaled', program: 'Travel in Turkey', stage: 'Profile', status: 'Active' };

const Page = ({ initialTab = 'Application', record = PX0, live }: { initialTab?: string; record?: ProgramRecord; live?: LiveProfile }) => {
  const [tab, setTab] = useState(initialTab);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [notesTab, setNotesTab] = useState<'Notes' | 'Tasks'>('Notes');
  const [appStatus, setAppStatus] = useState<ApplicationStatus>('Waiting screening');
  const [nfu, setNfu] = useState('');            // YYYY-MM-DD (prototype r.nfuIso)
  const [nfuOpen, setNfuOpen] = useState(false);
  const [nfuDraft, setNfuDraft] = useState('');
  const [nfuErr, setNfuErr] = useState(false);
  const [small, setSmall] = useState<{ message: string; undo: string; onUndo?: () => void } | null>(null);
  const nfuText = nfu ? new Date(`${nfu}T00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : undefined;
  const nfuSave = (v: string, message: string) => { setSmall({ message, undo: nfu }); setNfu(v); setNfuOpen(false); };
  const [menu, setMenu] = useState<{ anchor: HTMLElement; kebab: boolean } | null>(null);
  const flow = useStatusFlow({ ...record, id: live?.id ?? 'PX0' } /* the id links the exit dialog to the record's invoices */);
  const r = flow.record;
  const ledgerId = live?.id ?? 'PX0';
  const { ready } = useLedger(r.status === 'Exited');
  const rf = r.status === 'Exited' && ready && ceOn(ledgerId) ? refundState(ledgerId) : '';
  const statusMenu = menu ? (
    <ParticipantStatusMenu open anchor={menu.anchor} right={menu.kebab} status={r.status} program={r.program} exit={r.exit} done={r.done} archived={r.archived}
      withdrawalRequest={r.withdrawalRequest} onClose={() => setMenu(null)} onSelect={flow.onSelect}
      extra={menu.kebab ? [{ label: 'Edit participant', icon: 'v:edit' }, { label: 'Add label', icon: 'v:note' }] : undefined} />
  ) : null;
  const edits = usePaxEdits(r.program)[live?.id ?? ''];
  const assigned = live ? (edits?.assigned !== undefined ? edits.assigned : live.assigned) : 'Mohamed Saeed';
  const partner = live ? (edits?.partner !== undefined ? edits.partner : live.partner) : 'Elif Campus German';
  const code = live ? live.code : '#12699';
  const stages = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];
  const MAIN_ = live ? { ...MAIN, fields: [
    { label: 'Full Name', value: r.name }, { label: 'Email', value: <CopyText value={edits?.email ?? live.email} label="Email" /> }, { label: 'Phone Number', value: <CopyText value={edits?.phone ?? live.phone} label="Phone number" /> }, { label: 'Whatsapp Number', value: <CopyText value={edits?.wa ?? edits?.phone ?? live.phone} label="WhatsApp number" /> },
    { label: 'Date of Birth', value: '12 Dec 1991' /* prototype `pgProfile`: a fixed sample value */ }, { label: 'Gender', value: edits?.gender ?? (live.gender || 'Male') }, { label: 'English Level', value: edits?.english ?? (live.eng && live.eng !== '—' ? live.eng : 'Beginner') }] } : MAIN;
  const [appMenu, setAppMenu] = useState<HTMLElement | null>(null);
  const [stageView, setStageView] = useState<string | null>(null) /* prototype `stage` / `statusDDL`: the pipeline shows the picked stage */;
  const [stageMenu, setStageMenu] = useState<HTMLElement | null>(null);
  const [docTab, setDocTab] = useState<'Required' | 'Other'>('Required');
  const [apTab, setApTab] = useState<'Upcoming' | 'Past'>('Upcoming');
  const [payTab, setPayTab] = useState<'Invoices' | 'Payments'>('Invoices');
  const [progEl, setProgEl] = useState<HTMLElement | null>(null) /* prototype `profProgram` → `progSwitch` */;
  const [progName, setProgName] = useState<string | null>(null);
  const appCur = (live ? (edits?.appStatus ?? live.c.application?.status) : appStatus) as ApplicationStatus;
  const [appAt, setAppAt] = useState<string>();
  const appPick = (label: string) => {
    const v = applicationStatusOfLabel(label);
    setAppMenu(null); if (v === appCur) return;
    const message = `${r.name}: application ${v.toLowerCase()}`;
    if (live) { const prev = editPax(r.program, live.id, { appStatus: v, appAt: 'Just now' }); undoToast(message, () => restorePax(r.program, live.id, prev)); }
    else { const prev = appStatus; setAppStatus(v); setAppAt('Just now'); undoToast(message, () => setAppStatus(prev)); }
  };
  const appTip = applicationStatusTip(appCur, { id: live?.id ?? 'PX0', partner: partner || undefined, at: live ? edits?.appAt : appAt });
  const appOn = { open: !!appMenu, onClick: (e: import('react').MouseEvent<HTMLButtonElement>) => setAppMenu(appMenu ? null : e.currentTarget) };
  const appHead = live?.c.application ? { percent: live.c.application.percent, code: live.c.application.id, status: appCur, tip: appTip, ...appOn } : { percent: 9, code: 'APP-2611000', status: appCur, tip: appTip, ...appOn };
  const sections = [MAIN_, PERS].map((s) => ({ ...s, open: open[s.key] !== false }));
  const onToggle = (k: string, o: boolean) => setOpen({ ...open, [k]: o });
  const body = {
    Documents: <DocumentsTab first={r.name.split(' ')[0]} tab={docTab} onTabChange={setDocTab} items={docTab === 'Required' ? PP_DOCS_REQUIRED : PP_DOCS_OTHER} requiredCount={PP_DOCS_REQUIRED.length} otherCount={PP_DOCS_OTHER.length}
      onRequest={() => showToast('Request documents — not part of this flow')} onUpload={() => showToast('Upload — not part of this flow')} onOp={(_id, op) => showToast(`${op} — not part of this flow`)}  />,
    Resume: <ResumeTab {...PP_RESUME} onEdit={() => showToast('Edit resume — not part of this flow')} onAutofill={() => showToast('Autofill with AI — not part of this flow')} onStyle={() => showToast('Resume style — not part of this flow')} onPreview={() => showToast('Preview — not part of this flow')} onShare={() => showToast('Link copied')} onDownload={() => showToast('Download PDF (prototype)')} />,
    Appointments: <AppointmentsTab items={apTab === 'Upcoming' ? PP_APPTS : []} total={6} upcomingCount={6} pastCount={4} tab={apTab} onTabChange={setApTab} onAdd={() => showToast('Add appointment — not part of this flow')} onDateRange={() => showToast('Date range — not part of this flow')} />,
    Payments: <PaymentsTab tab={payTab} onTabChange={setPayTab} invoices={PP_INVOICES} onAdd={() => showToast('Add invoice — not part of this flow')} />,
    'Activity Logs': <ActivityLogsTab periods={PP_LOG_PERIODS} onSelectDate={() => showToast('Date picker — not part of this flow')} />,
    Stages: <StagesTab />,
    Placements: <PlacementsTab />,
    'Visa Info': <VisaInfoTab />,
    'Flights info': <FlightInfoTab />,
    'Notes & Tasks': <NotesTasksTab tab={notesTab} onTabChange={setNotesTab} notes={NOTES} tasks={[]} />,
    'Main Info': <ApplicationTab layout="fields" hideHeader sections={[MAIN_]} />,
  }[tab] ?? (
    // Application, and the tabs whose content has no sample data in the app yet (Documents, Resume, Appointments, Payments, Activity Logs).
    <ApplicationTab layout="fields" head={appHead} sections={sections} onToggle={onToggle} onDownload={() => showToast('Application downloaded (prototype)')} onEditSection={() => showToast('Edit section — not part of this flow')} />
  );
  return (
    <>
      <ProfilePage
        route="profile"
        profile={{
          tags: <ProfileTags email={live ? live.email : 'omar.khaled@mail.com'} current={r.program} record={live?.app ? live.id : undefined} />,
          statusBanner: r.withdrawalRequest && r.status === 'Active' ? <WithdrawalBanner at={r.withdrawalRequest.at} why={r.withdrawalRequest.why} onAccept={() => flow.onSelect('wAccept')} onReject={() => flow.onSelect('wReject')} /> : undefined,
          backLabel: 'Back to Applications', onBack: () => { window.location.hash = '#applications'; }, avatar: <Initials text={live ? initialsOf(r.name) : 'OK'} badge />,
          name: <><span>{r.name}</span><span className="text-sm font-normal text-grey-600">{code}</span><button type="button" className="w-4 h-4 text-grey-600 hover:text-primary-1000" aria-label="Copy participant ID" onClick={() => { try { void navigator.clipboard.writeText(code); } catch { /* clipboard blocked */ } showToast('Participant ID copied'); }}><Icon name="vx:copy" size={16} /></button></>,
          sub: <ProgramWithStatus programOnly={live?.app} extra={rf && rf !== 'No refund' ? <LedgerPill status={rf} /> : undefined} program={progName ?? r.program} onProgram={() => setProgEl((document.activeElement as HTMLElement | null) ?? null)} status={r.status} exit={r.exit} archived={r.archived} withdrawalRequested={!!r.withdrawalRequest}
            open={!!menu && !menu.kebab} onClick={(e) => setMenu(menu ? null : { anchor: e.currentTarget, kebab: false })} />,
          right: <ChannelActions skype onChannel={(c) => showToast(`${c} — not part of this flow`)} lead={<AddLabel labels={live ? labelPills(live.id, edits?.labels) : []} onClick={() => showToast('Add label — not part of this flow')} />} moreOpen={!!menu?.kebab} onMore={(a) => setMenu(menu ? null : { anchor: a, kebab: true })} />,
          statusLabel: 'Current Stage', status: stageView ?? r.stage, stages, current: Math.max(0, stages.indexOf(stageView ?? r.stage)), onStage: (i) => setStageView(stages[i]), onStatusClick: () => { const el = document.activeElement as HTMLElement | null; if (el && el !== document.body) setStageMenu(el); },
          info: <InfoGrid items={[['v:user', 'Assigned to', assigned ? <Assignee key="a" name={assigned} /> : 'Unassigned'], ['v:building', 'Partner', partner || '—'], ['v:calendar', 'Next Follow Up', <NextFollowUp key="n" date={nfuText} onClick={() => { setNfuDraft(nfu); setNfuErr(false); setNfuOpen(true); }} />], ['v:calendar', 'Start & End Date', live ? (live.start && live.end ? `${live.start} : ${live.end}` : '—') : '01 Jun 2027 : 30 Sep 2027']]}
            last={<span className="pill !h-9 bg-secondary-100 text-secondary-1100 !text-sm shrink-0">Pending <Icon name="v:info" size={16} color="var(--c-secondary-1000)" /></span>} />,
          tabs: PARTICIPANT_PROFILE_TABS, tab, onTab: setTab,
          children: body,
        }}
      />
      {statusMenu}
      {progEl ? <ProgramPopover anchor={progEl} open programs={['Work and Travel', 'Internship', 'Teach Abroad', 'Au Pair']} value={progName ?? r.program} onClose={() => setProgEl(null)} onExpand={() => setProgEl(null)} onPick={(v) => { setProgEl(null); setProgName(v); }} /> : null}
      {stageMenu ? <DropdownMenu anchor={stageMenu} open items={stages} current={stageView ?? r.stage} onClose={() => setStageMenu(null)} onPick={(v) => { setStageMenu(null); setStageView(v); }} /> : null}
      {appMenu ? <DropdownMenu anchor={appMenu} open items={APPLICATION_STATUS_ITEMS} className="app-st" search={false} current={applicationStatusLabel(appCur)} field="application status" onClose={() => setAppMenu(null)} onPick={appPick} /> : null}
      {nfuOpen ? (
        <NextFollowUpDialog open value={nfuDraft} hasDate={!!nfu} error={nfuErr} onChange={(v) => { setNfuDraft(v); setNfuErr(false); }}
          onCancel={() => setNfuOpen(false)} onClear={() => nfuSave('', 'Follow-up date cleared')}
          onSave={() => (nfuDraft ? nfuSave(nfuDraft, 'Follow-up date saved') : setNfuErr(true))} />
      ) : null}
      {small ? <Toast message={small.message} autoClose onUndo={() => { if (small.onUndo) small.onUndo(); else setNfu(small.undo); setSmall(null); }} onClose={() => setSmall(null)} /> : null}
      {flow.ui}
    </>
  );
};

/** `#profile` — `pgProfile` (v1.1.0): Omar Khaled #12699, Travel in Turkey with the status tag, the 12 live tabs, Next Follow Up, Application tab with "Application (9%) · APP-2611000 · In progress". */
export const Default = () => {
  /* `#profile/<id>?tab=<tab>`: a side-profile card opens the full profile on its tab (prototype `pvGo`) */
  const tab = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('tab');
  const id = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[1] ?? '';
  const initialTab = tab && (PARTICIPANT_PROFILE_TABS as readonly string[]).includes(tab) ? tab : 'Application';
  return id ? <Live id={id} initialTab={initialTab} /> : <Page key={tab ?? ''} initialTab={initialTab} />;
};

/** The profile of one participant (`#profile/<id>`): the record of the chosen program, like the prototype's `pgProfile` built from the row. Unknown ids show the story record. */
function Live({ id, initialTab }: { id: string; initialTab: string }) {
  const { program: cur, programs } = useProgram('ce');
  /* `CA…`: a row of Applications / All Participants (prototype `S.T.ceApps`, the programs in turn) */
  const app = /^CA(\d+)$/.exec(id);
  const program = app ? CE_APP_PROGRAMS[Number(app[1]) % CE_APP_PROGRAMS.length] : programOfPax(id, programs, cur);
  const file = useResource(`ce-${app ? 'app-' : ''}profiles__${slugOf(program)}` as ResourceKey);
  const rec = (file.data as unknown as { rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; partner: string; program: string; stage: string; pstat: string; exit: ProgramRecord['exit'] | null; arch: boolean; wreq: ProgramRecord['withdrawalRequest'] | null; done?: ProgramRecord['done'] | null; eng?: string; gender?: string; start?: string; end?: string }; c: ParticipantCardsData }> } | undefined)?.rows[id];
  const saved = usePaxRecord(program, id);
  /* `?as=<lead id>`: a lead enrolled in this program with no participant record, shown on a copy of one (prototype `leadPaxEnsure`) */
  const asId = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('as');
  const lp = useResource('lead-profiles' as ResourceKey, { enabled: !!asId });
  const asH = asId ? (lp.data as unknown as { rows: Record<string, { h: { name: string; email: string; phone: string } }> } | undefined)?.rows[asId]?.h : undefined;
  if (!rec || (asId && !asH && lp.isLoading)) return file.isLoading || lp.isLoading ? null : <Page initialTab={initialTab} />;
  const h = asH ? { ...rec.h, name: asH.name, email: asH.email, phone: asH.phone } : rec.h;
  const base: ProgramRecord = { id, name: h.name, program: h.program, stage: h.stage, status: (h.pstat ?? 'Active') as ProgramRecord['status'], exit: h.exit ?? undefined, done: h.done ?? undefined, archived: h.arch, withdrawalRequest: h.wreq ?? undefined };
  return <Page key={`${program}|${id}|${asId ?? ''}`} initialTab={initialTab} record={saved ?? base} live={{ id, code: h.code, email: h.email, phone: h.phone, assigned: h.assigned, partner: h.partner, eng: rec.h.eng ?? (app ? rec.c.english : undefined), gender: rec.h.gender ?? (app ? rec.c.gender : undefined), start: rec.h.start, end: rec.h.end, app: !!app, c: rec.c }} />;
}
/** Stages tab selected. */
export const StagesTabSelected = () => <Page initialTab="Stages" />;
/** Completed in this program. */
export const Completed = () => <Page record={{ ...PX0, status: 'Completed', done: { at: '20 Nov 2026', by: 'Saeed Gamal' } }} />;
/** Exited (Withdrawn · Stopped responding). */
export const Exited = () => <Page record={{ ...PX0, status: 'Exited', exit: { reason: 'withdrawn', sub: 'Stopped responding', at: '12 Nov 2026', by: 'Saeed Gamal' } }} />;
/** Active with a withdrawal request from the Student Portal. */
export const WithdrawalRequested = () => <Page record={{ ...PX0, withdrawalRequest: { at: '24 Nov 2026', why: 'I got a job offer and can’t travel this summer.' } }} />;
