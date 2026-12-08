import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProfileTabs, type ProfileTabsProps } from './ProfileTabs';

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
