import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProfilePage } from '@/components/templates/ProfilePage';
import { Icon } from '@/components/atoms/Icon';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { StagesTab } from '@/components/organisms/StagesTab';
import { AddLabel, ChannelActions, Assignee, InfoGrid, Initials } from './_shared/profile';

export default { title: 'Pages/Cultural Exchange/Participant Profile', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const MAIN = { key: 'pmain', title: 'Main Information', fields: [
  { label: 'Full Name', value: 'Omar Khaled' }, { label: 'Email', value: 'omar.khaled@mail.com' }, { label: 'Phone Number', value: '+20 1044331656' }, { label: 'Whatsapp Number', value: '+20 1044331656' },
  { label: 'Date of Birth', value: '12 Dec 1991' }, { label: 'Gender', value: 'Male' }, { label: 'English Level', value: 'Beginner' }] };
const PERS = { key: 'ppers', title: 'Personal Information', fields: [{ label: 'Nationality', value: 'Egypt' }, { label: 'Country of Residence', value: 'Egypt' }, { label: 'City', value: 'Cairo' }] };

const Page = ({ initialTab = 'Application' }: { initialTab?: string }) => {
  const [tab, setTab] = useState(initialTab);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <ProfilePage
      route="profile"
      profile={{
        backLabel: 'Back to Applications', avatar: <Initials text="OK" badge />,
        name: <><span>Omar Khaled</span><span className="text-sm font-normal text-grey-600">#12699</span><button type="button" className="w-4 h-4 text-grey-600 hover:text-primary-1000" aria-label="Copy participant ID"><Icon name="vx:copy" size={16} /></button></>,
        sub: <button type="button" className="inline-flex items-center gap-1 text-sm font-medium text-secondary-1100" aria-haspopup="menu" aria-expanded="false">Travel in Turkey<Icon name="vx:arrow-square-down" size={16} /></button>,
        right: <ChannelActions skype lead={<AddLabel />} />,
        statusLabel: 'Current Stage', status: 'Profile', stages: ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'], current: 0,
        info: <InfoGrid items={[['v:user', 'Assigned to', <Assignee key="a" name="Mohamed Saeed" />], ['v:building', 'Partner', 'Elif Campus German'], ['v:idcard', 'Visa Result', 'Not started'], ['v:calendar', 'Start & End Date', '01 Jun 2027 : 30 Sep 2027']]} last={<span className="pill !h-9 bg-secondary-100 text-secondary-1100 !text-sm shrink-0">Pending <Icon name="v:info" size={16} color="var(--c-secondary-1000)" /></span>} />,
        tabs: ['Application', 'Resume', 'Stages', 'Placements', 'Appointments', 'Documents', 'Tasks', 'Activity Logs', 'Payments', 'Visa Info', 'Flight Info'], tab, onTab: setTab,
        children: tab === 'Stages' ? <StagesTab /> : <ApplicationTab layout="fields" sections={[MAIN, PERS].map((s) => ({ ...s, open: open[s.key] !== false }))} onToggle={(k, o) => setOpen({ ...open, [k]: o })} />,
      }}
    />
  );
};

/** `#profile` — `pgProfile`: Omar Khaled #12699 (Travel in Turkey), Current Stage Profile, Application tab. */
export const Default: Story = { render: () => <Page /> };
/** Stages tab selected. */
export const StagesTabSelected: Story = { render: () => <Page initialTab="Stages" /> };
