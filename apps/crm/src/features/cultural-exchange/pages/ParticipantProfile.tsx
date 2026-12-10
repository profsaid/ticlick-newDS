// Page `ParticipantProfile` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { ProfilePage } from '@/components/templates/ProfilePage';
import { Icon } from '@/components/atoms/Icon';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { StagesTab } from '@/components/organisms/StagesTab';
import { PlacementsTab } from '@/components/organisms/PlacementsTab';
import { FlightInfoTab } from '@/components/organisms/FlightInfoTab';
import { VisaInfoTab } from '@/components/organisms/VisaInfoTab';
import { NotesTasksTab } from '@/components/organisms/NotesTasksTab';
import { NextFollowUpDialog } from '@/components/organisms/NextFollowUpDialog';
import { Toast } from '@/components/molecules/Toast';
import { ParticipantStatusMenu } from '@/components/molecules/ParticipantStatusMenu';
import { PARTICIPANT_PROFILE_TABS } from '@/components/molecules/ProfileTabs';
import type { ApplicationStatus } from '@/components/molecules/ApplicationStatusCell';
import { ChannelActions, AddLabel, Assignee, InfoGrid, Initials, NextFollowUp, ProgramWithStatus } from '@/components/templates/ProfilePage/parts';
import { useStatusFlow, type ProgramRecord } from '@crm/shared/status/useStatusFlow';

const MAIN = { key: 'pmain', title: 'Main Information', fields: [
  { label: 'Full Name', value: 'Omar Khaled' }, { label: 'Email', value: 'omar.khaled@mail.com' }, { label: 'Phone Number', value: '+20 1044331656' }, { label: 'Whatsapp Number', value: '+20 1044331656' },
  { label: 'Date of Birth', value: '12 Dec 1991' }, { label: 'Gender', value: 'Male' }, { label: 'English Level', value: 'Beginner' }] };
const PERS = { key: 'ppers', title: 'Personal Information', fields: [{ label: 'Nationality', value: 'Egypt' }, { label: 'Country of Residence', value: 'Egypt' }, { label: 'City', value: 'Cairo' }] };
const NOTES = [
  { id: 'n1', author: 'Ahmad Al-Mashaikh', at: '22 Nov 2026', text: 'Asked about the visa interview dates — follow up on Thursday.' },
  { id: 'n2', author: 'Mohamed Saeed', at: '17 Nov 2026', text: 'Missing passport copy.' },
  { id: 'n3', author: 'Ahmad Al-Mashaikh', at: '9 Oct 2026', text: 'Prefers a program that starts in summer.' },
];
const PX0: ProgramRecord = { name: 'Omar Khaled', program: 'Travel in Turkey', stage: 'Profile', status: 'Active' };

const Page = ({ initialTab = 'Application', record = PX0 }: { initialTab?: string; record?: ProgramRecord }) => {
  const [tab, setTab] = useState(initialTab);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [notesTab, setNotesTab] = useState<'Notes' | 'Tasks'>('Notes');
  const [appStatus, setAppStatus] = useState<ApplicationStatus>('In progress');
  const [nfu, setNfu] = useState('');            // YYYY-MM-DD (prototype r.nfuIso)
  const [nfuOpen, setNfuOpen] = useState(false);
  const [nfuDraft, setNfuDraft] = useState('');
  const [nfuErr, setNfuErr] = useState(false);
  const [small, setSmall] = useState<{ message: string; undo: string } | null>(null);
  const nfuText = nfu ? new Date(`${nfu}T00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : undefined;
  const nfuSave = (v: string, message: string) => { setSmall({ message, undo: nfu }); setNfu(v); setNfuOpen(false); };
  const [menu, setMenu] = useState<{ anchor: HTMLElement; kebab: boolean } | null>(null);
  const flow = useStatusFlow(record);
  const r = flow.record;
  const statusMenu = menu ? (
    <ParticipantStatusMenu open anchor={menu.anchor} right={menu.kebab} status={r.status} program={r.program} exit={r.exit} done={r.done} archived={r.archived}
      withdrawalRequest={r.withdrawalRequest} onClose={() => setMenu(null)} onSelect={flow.onSelect}
      extra={menu.kebab ? [{ label: 'Edit participant', icon: 'v:edit' }, { label: 'Add label', icon: 'v:note' }] : undefined} />
  ) : null;
  const sections = [MAIN, PERS].map((s) => ({ ...s, open: open[s.key] !== false }));
  const onToggle = (k: string, o: boolean) => setOpen({ ...open, [k]: o });
  const body = {
    Stages: <StagesTab />,
    Placements: <PlacementsTab />,
    'Visa Info': <VisaInfoTab />,
    'Flights info': <FlightInfoTab />,
    'Notes & Tasks': <NotesTasksTab tab={notesTab} onTabChange={setNotesTab} notes={NOTES} tasks={[]} />,
    'Main Info': <ApplicationTab layout="fields" hideHeader sections={[MAIN]} />,
  }[tab] ?? (
    // Application, and the tabs whose content has no sample data in the app yet (Documents, Resume, Appointments, Payments, Activity Logs).
    <ApplicationTab layout="fields" head={{ percent: 9, code: 'APP-2611000', status: appStatus }} sections={sections} onToggle={onToggle} />
  );
  void setAppStatus; // the head's status menu is the design-system DropdownMenu; wiring its pick to the record waits for the data layer's mutations
  return (
    <>
      <ProfilePage
        route="profile"
        profile={{
          backLabel: 'Back to Applications', avatar: <Initials text="OK" badge />,
          name: <><span>{r.name}</span><span className="text-sm font-normal text-grey-600">#12699</span><button type="button" className="w-4 h-4 text-grey-600 hover:text-primary-1000" aria-label="Copy participant ID"><Icon name="vx:copy" size={16} /></button></>,
          sub: <ProgramWithStatus program={r.program} status={r.status} exit={r.exit} archived={r.archived} withdrawalRequested={!!r.withdrawalRequest}
            open={!!menu && !menu.kebab} onClick={(e) => setMenu(menu ? null : { anchor: e.currentTarget, kebab: false })} />,
          right: <ChannelActions skype lead={<AddLabel />} moreOpen={!!menu?.kebab} onMore={(a) => setMenu(menu ? null : { anchor: a, kebab: true })} />,
          statusLabel: 'Current Stage', status: r.stage, stages: ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'], current: 0,
          info: <InfoGrid items={[['v:user', 'Assigned to', <Assignee key="a" name="Mohamed Saeed" />], ['v:building', 'Partner', 'Elif Campus German'], ['v:calendar', 'Next Follow Up', <NextFollowUp key="n" date={nfuText} onClick={() => { setNfuDraft(nfu); setNfuErr(false); setNfuOpen(true); }} />], ['v:calendar', 'Start & End Date', '01 Jun 2027 : 30 Sep 2027']]}
            last={<span className="pill !h-9 bg-secondary-100 text-secondary-1100 !text-sm shrink-0">Pending <Icon name="v:info" size={16} color="var(--c-secondary-1000)" /></span>} />,
          tabs: PARTICIPANT_PROFILE_TABS, tab, onTab: setTab,
          children: body,
        }}
      />
      {statusMenu}
      {nfuOpen ? (
        <NextFollowUpDialog open value={nfuDraft} hasDate={!!nfu} error={nfuErr} onChange={(v) => { setNfuDraft(v); setNfuErr(false); }}
          onCancel={() => setNfuOpen(false)} onClear={() => nfuSave('', 'Follow-up date cleared')}
          onSave={() => (nfuDraft ? nfuSave(nfuDraft, 'Follow-up date saved') : setNfuErr(true))} />
      ) : null}
      {small ? <Toast message={small.message} autoClose onUndo={() => { setNfu(small.undo); setSmall(null); }} onClose={() => setSmall(null)} /> : null}
      {flow.ui}
    </>
  );
};

/** `#profile` — `pgProfile` (v1.1.0): Omar Khaled #12699, Travel in Turkey with the status tag, the 12 live tabs, Next Follow Up, Application tab with "Application (9%) · APP-2611000 · In progress". */
export const Default = () => {
  /* `#profile/<id>?tab=<tab>`: a side-profile card opens the full profile on its tab (prototype `pvGo`) */
  const tab = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('tab');
  return <Page key={tab ?? ''} initialTab={tab && (PARTICIPANT_PROFILE_TABS as readonly string[]).includes(tab) ? tab : 'Application'} />;
};
/** Stages tab selected. */
export const StagesTabSelected = () => <Page initialTab="Stages" />;
/** Completed in this program. */
export const Completed = () => <Page record={{ ...PX0, status: 'Completed', done: { at: '20 Nov 2026', by: 'Saeed Gamal' } }} />;
/** Exited (Withdrawn · Stopped responding). */
export const Exited = () => <Page record={{ ...PX0, status: 'Exited', exit: { reason: 'withdrawn', sub: 'Stopped responding', at: '12 Nov 2026', by: 'Saeed Gamal' } }} />;
/** Active with a withdrawal request from the Student Portal. */
export const WithdrawalRequested = () => <Page record={{ ...PX0, withdrawalRequest: { at: '24 Nov 2026', why: 'I got a job offer and can’t travel this summer.' } }} />;
