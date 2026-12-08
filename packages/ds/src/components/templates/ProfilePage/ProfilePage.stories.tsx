import type { Meta, StoryObj } from '@storybook/react';
import { ProfilePage } from './ProfilePage';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { ChannelActions, AddLabel, InfoGrid, Assignee, Initials, NextFollowUp, ProgramWithStatus } from './parts';
import { PARTICIPANT_PROFILE_TABS } from '@/components/molecules/ProfileTabs';
import { Icon } from '@/components/atoms/Icon';

const meta: Meta<typeof ProfilePage> = { title: 'Templates/ProfilePage', component: ProfilePage, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof ProfilePage>;

const SEC = [{ key: 'pmain', title: 'Main Information', fields: [{ label: 'Full Name', value: 'Omar Khaled' }, { label: 'Email', value: 'omar.khaled@mail.com' }] }];
const study = {
  backLabel: 'Back to Applications', avatar: <Initials text="OK" badge />,
  name: <><span>Omar Khaled</span><span className="text-sm font-normal text-grey-600">#12699</span></>,
  right: <ChannelActions skype lead={<AddLabel />} />,
  statusLabel: 'Current Stage', status: 'Profile', stages: ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'], current: 0,
  info: <InfoGrid items={[['v:user', 'Assigned to', <Assignee key="a" name="Mohamed Saeed" />], ['v:building', 'Partner', 'Elif Campus German'], ['v:idcard', 'Visa Result', 'Not started'], ['v:calendar', 'Start & End Date', '01 Jun 2027 : 30 Sep 2027']]} last={<span className="pill !h-9 bg-secondary-100 text-secondary-1100 !text-sm shrink-0">Pending <Icon name="v:info" size={16} color="var(--c-secondary-1000)" /></span>} />,
  tabs: ['Application', 'Resume', 'Stages', 'Placements', 'Documents'], tab: 'Application',
  children: <ApplicationTab layout="fields" sections={SEC} />,
};

/** Participant (Exchange) profile: status tag after the program, the 12 live tabs, Next Follow Up in the info card (v1.1.0). */
const profile = {
  ...study,
  sub: <ProgramWithStatus program="Travel in Turkey" />,
  right: <ChannelActions skype lead={<AddLabel />} />,
  info: <InfoGrid items={[['v:user', 'Assigned to', <Assignee key="a" name="Mohamed Saeed" />], ['v:building', 'Partner', 'Elif Campus German'], ['v:calendar', 'Next Follow Up', <NextFollowUp key="n" />], ['v:calendar', 'Start & End Date', '01 Jun 2027 : 30 Sep 2027']]} last={<span className="pill !h-9 bg-secondary-100 text-secondary-1100 !text-sm shrink-0">Pending <Icon name="v:info" size={16} color="var(--c-secondary-1000)" /></span>} />,
  tabs: PARTICIPANT_PROFILE_TABS,
};

/** Header, status card with the stage pipeline, info grid, tabs and the tab body. */
export const Default: Story = { args: { route: 'profile', profile } };
/** Side menu collapsed. */
export const SidebarCollapsed: Story = { args: { route: 'profile', menuCollapsed: true, profile } };
/** A later stage: earlier stages are done. */
export const LaterStage: Story = { args: { route: 'profile', profile: { ...profile, status: 'Visa', current: 3 } } };
/** Study Abroad student profile: no status tag, Visa Result in the info card. */
export const StudyAbroad: Story = { args: { route: 'profile', profile: study } };
