import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { PARTICIPANT_PROFILE_TABS, ProfileTabs, type ProfileTabsProps } from './ProfileTabs';

const TABS = ['Application', 'Programs Interested', 'Appointments', 'Documents', 'Notes & Tasks', 'Activity Logs'];

const meta = {
  title: 'Molecules/Profile Tabs',
  component: ProfileTabs,
  decorators: [(Story, ctx) => <div style={{ width: (ctx.parameters.width as number | undefined) ?? 1000 }}><Story /></div>],
  args: { tabs: TABS, value: 'Application' },
  argTypes: { value: { control: 'select', options: TABS } },
} satisfies Meta<typeof ProfileTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

function Live(args: ProfileTabsProps) {
  const [v, setV] = useState(args.value);
  return <ProfileTabs {...args} value={v} onChange={setV} />;
}

export const Default: Story = { render: (a) => <Live {...a} /> };
export const ActiveDocuments: Story = { args: { value: 'Documents' }, render: (a) => <Live {...a} /> };
/** Student profile (Study Abroad) tabs. */
export const StudentProfile: Story = {
  args: { tabs: ['Application', 'Universities Applications', 'Documents', 'Payments', 'Visa Info', 'Flights info', 'Notes & Tasks'], value: 'Payments' },
  render: (a) => <Live {...a} />,
};
/** Narrow container: the strip scrolls without a scrollbar. */
export const Overflow: Story = {
  parameters: { width: 480 },
  render: (a) => <Live {...a} />,
};
/** Participant profile (v1.1.0): the 12 live tabs in the live order. They do not fit 1000 px: no scrollbar, the right arrow shows. */
export const ParticipantTabs: Story = { args: { tabs: PARTICIPANT_PROFILE_TABS }, render: (a) => <Live {...a} /> };
/** The last tab is active: the strip starts scrolled so it is in view (48 px margin) and the left arrow shows. */
export const ActiveTabKeptInView: Story = { args: { tabs: PARTICIPANT_PROFILE_TABS, value: 'Main Info' }, render: (a) => <Live {...a} /> };
/** Wide enough for every tab: no arrow. */
export const NoArrowWhenTheyFit: Story = { parameters: { width: 1500 }, args: { tabs: PARTICIPANT_PROFILE_TABS }, render: (a) => <Live {...a} /> };
