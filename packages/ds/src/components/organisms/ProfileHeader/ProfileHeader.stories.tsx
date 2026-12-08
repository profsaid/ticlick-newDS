import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { ProfileHeaderDot, ProfileHeaderDropdown } from '@/components/molecules/ProfileHeaderDropdown';
import { StagesTab } from '@/components/organisms/StagesTab';
import { PlacementsTab } from '@/components/organisms/PlacementsTab';
import { PARTICIPANT_PROFILE_TABS } from '@/components/molecules/ProfileTabs';
import { ParticipantStatusMenu } from '@/components/molecules/ParticipantStatusMenu';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { NotesTasksTab } from '@/components/organisms/NotesTasksTab';
import { FlightInfoTab } from '@/components/organisms/FlightInfoTab';
import { NextFollowUp, ProgramWithStatus } from '@/components/templates/ProfilePage/parts';
import { ProfileHeader, type ProfileHeaderProps } from './ProfileHeader';

function KebabOpen(args: ProfileHeaderProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  useEffect(() => { setAnchor(document.querySelector<HTMLElement>('button[aria-label="More"]')); }, []);
  return (
    <>
      <ProfileHeader {...args} right={<Actions skype moreOpen={!!anchor} />} />
      <ParticipantStatusMenu status="Active" program="Travel in Turkey" anchor={anchor} open={!!anchor} right onClose={() => setAnchor(null)} extra={[{ label: 'Edit participant', icon: 'v:edit' }, { label: 'Add label', icon: 'v:note' }]} />
    </>
  );
}

const meta: Meta<typeof ProfileHeader> = {
  title: 'Organisms/ProfileHeader',
  component: ProfileHeader,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div id="page" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof ProfileHeader>;

const ChannelBtn = ({ label, children }: { label: string; children: ReactNode }) => (
  <button type="button" className="w-10 h-10 rounded-xl border border-primary-200 bg-white flex items-center justify-center hover:bg-primary-50" aria-label={label}>{children}</button>
);
const Skype = () => (
  <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="var(--raw-00aff0)" /><text x="12" y="17" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--c-white)" fontFamily="Poppins">S</text></svg>
);
const WhatsApp = () => (
  <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="var(--raw-25d366)" /><path d="M8 8.5c0 4 3.5 7.5 7.5 7.5l1-1.6-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2Z" fill="var(--c-white)" /></svg>
);
const Actions = ({ skype, onMore, moreOpen }: { skype?: boolean; onMore?: (a: HTMLButtonElement) => void; moreOpen?: boolean }) => (
  <>
    <div className="h-10 flex items-center gap-1 p-1 rounded-xl border border-primary-200 bg-white">
      <button type="button" className="w-8 h-8 rounded-lg hover:bg-primary-50 inline-flex items-center justify-center text-grey-800" aria-label="Add label"><Icon name="v:plus" size={16} /></button>
    </div>
    <span className="w-px h-10 bg-primary-200" />
    {skype ? <ChannelBtn label="Skype"><Skype /></ChannelBtn> : null}
    <ChannelBtn label="WhatsApp"><WhatsApp /></ChannelBtn>
    <ChannelBtn label="Email"><Icon name="v:mail" size={24} color="var(--raw-fdba3b)" strokeWidth={2} /></ChannelBtn>
    <ChannelBtn label="Call"><Icon name="v:phone" size={24} color="var(--c-green-500)" strokeWidth={2} /></ChannelBtn>
    <button type="button" className="w-10 h-10 rounded-xl border border-primary-200 bg-white flex items-center justify-center hover:bg-primary-50" aria-haspopup="menu" aria-expanded={!!moreOpen} aria-label="More" onClick={(e) => onMore?.(e.currentTarget)}><Icon name="v:kebab" size={20} /></button>
  </>
);
const InfoGrid = ({ items, last }: { items: [string, string, ReactNode][]; last?: ReactNode }) => (
  <div className="grid grid-cols-4 mt-3 rounded-xl border border-primary-200">
    {items.map(([i, l, v], k) => (
      <div key={l} className={`p-4 flex items-center gap-3 ${k === 3 ? 'justify-between' : ''}`}>
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-grey-100 text-grey-500 flex items-center justify-center shrink-0"><Icon name={i} size={20} color="currentColor" /></span>
          <div className="leading-tight min-w-0 text-sm"><div className="text-grey-600 whitespace-nowrap">{l}</div><div className="font-medium text-grey-900 truncate">{v}</div></div>
        </div>
        {k === 3 ? last : null}
      </div>
    ))}
  </div>
);
const Assignee = ({ name }: { name: string }) => <span className="inline-flex items-center gap-1.5 max-w-full align-bottom"><Avatar name={name} size={20} /><span className="truncate">{name}</span></span>;
const Initials = ({ text }: { text: string }) => <span className="w-16 h-16 rounded-full bg-primary-100 text-primary-1000 text-xl font-semibold flex items-center justify-center shrink-0">{text}</span>;

const PX0_MAIN = [
  { label: 'Full Name', value: 'Omar Khaled' }, { label: 'Email', value: 'omar.khaled@mail.com' }, { label: 'Phone Number', value: '+20 1044331656' }, { label: 'Whatsapp Number', value: '+20 1044331656' },
  { label: 'Date of Birth', value: '12 Dec 1991' }, { label: 'Gender', value: 'Male' }, { label: 'English Level', value: 'Beginner' },
];
const PX0_NOTES = [
  { id: 'n1', author: 'Ahmad Al-Mashaikh', at: '22 Nov 2026', text: 'Asked about the visa interview dates — follow up on Thursday.' },
  { id: 'n2', author: 'Mohamed Saeed', at: '17 Nov 2026', text: 'Missing passport copy.' },
  { id: 'n3', author: 'Ahmad Al-Mashaikh', at: '9 Oct 2026', text: 'Prefers a program that starts in summer.' },
];
const PAX_INFO = (nfu?: string) => [['v:user', 'Assigned to', <Assignee key="a" name="Mohamed Saeed" />], ['v:building', 'Partner', 'Elif Campus German'], ['v:calendar', 'Next Follow Up', <NextFollowUp key="n" date={nfu} />], ['v:calendar', 'Start & End Date', '01 Jun 2027 : 30 Sep 2027']] as [string, string, ReactNode][];
const PAX_PENDING = <span className="pill !h-9 bg-secondary-100 text-secondary-1100 !text-sm shrink-0">Pending <Icon name="v:info" size={16} color="var(--c-secondary-1000)" /></span>;
const paxArgs = (over: Partial<Parameters<typeof ProgramWithStatus>[0]> = {}, nfu?: string) => ({
  backLabel: 'Back to Applications',
  avatar: (
    <div className="relative shrink-0"><Initials text="OK" /><span className="absolute -bottom-0.5 left-1.5 w-5 h-5 rounded-full bg-white border border-primary-200 flex items-center justify-center text-primary-1000"><Icon name="v:user" size={11} color="var(--c-primary-1000)" strokeWidth={2} /></span></div>
  ),
  name: <><span>Omar Khaled</span><span className="text-sm font-normal text-grey-600">#12699</span><button type="button" className="w-4 h-4 text-grey-600 hover:text-primary-1000" aria-label="Copy participant ID"><Icon name="vx:copy" size={16} /></button></>,
  sub: <ProgramWithStatus program="Travel in Turkey" {...over} />,
  right: <Actions skype />,
  statusLabel: 'Current Stage', status: 'Profile', stages: ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'], current: 0,
  assigned: <span className="ml-auto text-xs text-grey-600">Assigned to <span className="inline-flex items-center gap-1.5 align-middle"><Avatar name="Mohamed Saeed" size={20} /><b className="font-semibold text-grey-900">Mohamed Saeed</b></span></span>,
  info: <InfoGrid items={PAX_INFO(nfu)} last={PAX_PENDING} />,
  tabs: PARTICIPANT_PROFILE_TABS, tab: 'Stages',
  children: <StagesTab />,
});

/** Participant (Cultural Exchange) profile, Stages tab: the prototype's PX0. Status tag after the program, Next Follow Up in the info card, the 12 live tabs (the strip scrolls; the arrow shows at the end with more tabs). */
export const Participant: Story = { args: paxArgs() };
/** Application tab: "Application (9%) · APP-2611000 · [In progress ▾]". */
export const ParticipantApplicationTab: Story = {
  args: {
    ...paxArgs(), tab: 'Application',
    children: <ApplicationTab layout="fields" head={{ percent: 9, code: 'APP-2611000', status: 'In progress' }} sections={[{ key: 'pmain', title: 'Main Information', fields: PX0_MAIN }, { key: 'ppers', title: 'Personal Information', fields: [{ label: 'Nationality', value: 'Egypt' }, { label: 'Country of Residence', value: 'Egypt' }, { label: 'City', value: 'Cairo' }] }]} />,
  },
};
/** Main Info tab (the last one): the strip is scrolled so it is in view and the left arrow shows. The tab body is the Main Information card alone. */
export const ParticipantMainInfoTab: Story = {
  args: {
    ...paxArgs(), tab: 'Main Info',
    children: <ApplicationTab layout="fields" hideHeader sections={[{ key: 'pmain2', title: 'Main Information', fields: PX0_MAIN }]} />,
  },
};
/** Notes & Tasks tab (the old Tasks tab, renamed). */
export const ParticipantNotesTasksTab: Story = { args: { ...paxArgs(), tab: 'Notes & Tasks', children: <NotesTasksTab tab="Notes" notes={PX0_NOTES} tasks={[]} /> } };
/** Flights info tab (the old Flight Info tab, renamed). */
export const ParticipantFlightsInfoTab: Story = { args: { ...paxArgs(), tab: 'Flights info', children: <FlightInfoTab /> } };
/** Next Follow Up set: the date with a pencil. */
export const ParticipantNextFollowUpSet: Story = { args: paxArgs({}, '12 Dec 2026') };
/** Completed in this program: blue status tag. */
export const ParticipantCompleted: Story = { args: paxArgs({ status: 'Completed' }) };
/** Exited: red tag with the reason; with a withdrawal request the Active tag shows an amber dot. */
export const ParticipantExited: Story = { args: paxArgs({ status: 'Exited', exit: { reason: 'withdrawn', sub: 'Stopped responding', at: '12 Nov 2026', by: 'Saeed Gamal' } }) };
export const ParticipantWithdrawalRequested: Story = { args: paxArgs({ withdrawalRequested: true }) };
/** The ⋮ menu: the status rows, then Edit participant and Add label (Delete is gone). The menu is portalled to `body`. */
export const ParticipantKebabMenu: Story = {
  args: paxArgs(),
  render: (args) => <KebabOpen {...args} />,
};
/** Another tab selected: Placements. */
export const ParticipantPlacementsTab: Story = { args: { ...Participant.args, tab: 'Placements', children: <PlacementsTab /> } };
/** A later stage: earlier stages done, later ones to do. */
export const ParticipantLaterStage: Story = { args: { ...Participant.args, status: 'Visa', current: 3 } };
/** Lead profile: source and English level dropdowns under the name, Current Status, archived banner. */
export const LeadArchived: Story = {
  args: {
    backLabel: 'Back to Leads', gap: true,
    banner: <div className="px-6 py-2.5 bg-grey-100 border-b border-grey-200 flex items-center gap-2 text-sm text-grey-800">This lead is archived. It is hidden from the Leads table unless you show archived leads.<button type="button" className="ml-auto btn btn-w h-8 px-3 !text-sm">Unarchive</button></div>,
    avatarName: 'Adam Fathy',
    name: <><span>Adam Fathy</span><span className="text-sm font-normal text-grey-600">#9847253</span></>,
    sub: <><ProfileHeaderDropdown variant="dd" value="Facebook" /><ProfileHeaderDot /><ProfileHeaderDropdown variant="dd" value="Beginner" /></>,
    right: <Actions />,
    statusLabel: 'Current Status', status: 'Interested', stages: ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'], current: 5,
    tabs: ['Application', 'Programs Interested', 'Majors Interested', 'Appointments', 'Documents', 'Tasks', 'Activity Logs'], tab: 'Application',
    children: <div className="text-sm text-grey-600">Tab body.</div>,
  },
};
