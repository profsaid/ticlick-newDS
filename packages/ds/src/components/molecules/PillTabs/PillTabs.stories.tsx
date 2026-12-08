import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { PillTabs, type PillTabsProps } from './PillTabs';

const meta = {
  title: 'Molecules/Pill Tabs',
  component: PillTabs,
  args: { tabs: [{ label: 'Upcoming', count: 3 }, { label: 'Past', count: 1 }], value: 'Upcoming', countStyle: 'paren', variant: 'pill' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['pill', 'chip'] },
    countStyle: { control: 'inline-radio', options: ['tab-n', 'muted', 'paren'] },
    value: { control: 'text' },
  },
} satisfies Meta<typeof PillTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

function Live(args: PillTabsProps) {
  const [v, setV] = useState(args.value);
  return <PillTabs {...args} value={v} onChange={setV} />;
}

/** Appointments: Upcoming (n) / Past (n). */
export const UpcomingPast: Story = { render: (a) => <Live {...a} /> };
/** Notes / Tasks with the small grey count. */
export const NotesTasks: Story = {
  args: { tabs: [{ label: 'Notes', count: 4 }, { label: 'Tasks', count: 2 }], value: 'Notes', countStyle: 'muted' },
  render: (a) => <Live {...a} />,
};
/** Invoices / Payments, no count. */
export const InvoicesPayments: Story = {
  args: { tabs: [{ label: 'Invoices' }, { label: 'Payments' }], value: 'Payments' },
  render: (a) => <Live {...a} />,
};
/** Documents: Required by the program / Other documents with the orange number. */
export const RequiredOther: Story = {
  args: { tabs: [{ label: 'Required by the program', value: 'Required', count: 6 }, { label: 'Other documents', value: 'Other', count: 2 }], value: 'Required', countStyle: 'tab-n' },
  render: (a) => <Live {...a} />,
};
/** Three pills with counts. */
export const ThreePills: Story = {
  args: { tabs: [{ label: 'All', count: 20 }, { label: 'Open', count: 12 }, { label: 'Closed', count: 8 }], value: 'Open', countStyle: 'tab-n' },
  render: (a) => <Live {...a} />,
};
/** `fuChips`: Follow-ups status chips (divider + two chips). */
export const FollowUpChips: Story = {
  args: { variant: 'chip', tabs: [{ label: 'Unresolved', count: 12 }, { label: 'Resolved', count: 7 }], value: 'Unresolved' },
  render: (a) => <Live {...a} />,
};
