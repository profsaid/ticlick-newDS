import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tabs, type TabsProps } from './Tabs';
import { PillTabs } from '@/components/molecules/PillTabs';

const meta = {
  title: 'Molecules/Tabs',
  component: Tabs,
  decorators: [(Story, ctx) => <div style={{ width: (ctx.parameters.width as number | undefined) ?? 640 }}><Story /></div>],
  args: {
    tabs: [{ label: 'Approved', count: 12, icon: 'vx:tick-square' }, { label: 'Pending', count: 3, icon: 'vx:clock' }, { label: 'Others', count: 1 }],
    value: 'Approved',
  },
  argTypes: { value: { control: 'text' }, tabs: { control: 'object' } },
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

function Live(args: TabsProps) {
  const [v, setV] = useState(args.value);
  return <Tabs {...args} value={v} onChange={setV} />;
}

/** `tabsRow` with counts: label + orange number, no brackets. The prototype's `decorateTabs` adds the status icons (Approved, Pending) by keyword; Others has none. */
export const WithCounts: Story = { render: (a) => <Live {...a} /> };
/** `npTabs` — tabs without counts (they carry `data-tico`, so the prototype adds no icon). */
export const WithoutCounts: Story = {
  args: { tabs: [{ label: 'Notes' }, { label: 'Tasks' }, { label: 'Activity' }], value: 'Notes', autoIcons: false },
  render: (a) => <Live {...a} />,
};
/** `schTabs` — module tabs with an icon in front (the prototype adds it to module tabs only). */
export const WithIcons: Story = {
  args: { tabs: [{ label: 'Schools', count: 24, icon: 'tc:schools-catalog' }, { label: 'Majors', count: 61, icon: 'tc:course' }], value: 'Schools' },
  render: (a) => <Live {...a} />,
};
/** Stage tabs are the program's own stages: no icon (T-010, 2 Dec). */
export const StageTabsNoIcons: Story = {
  args: { tabs: [{ label: 'Application', count: 8 }, { label: 'Interview', count: 4 }, { label: 'Visa', count: 2 }, { label: 'Travel', count: 0 }], value: 'Interview', autoIcons: false },
  render: (a) => <Live {...a} />,
};
/** `leadTabs` on Follow-ups: the Unresolved / Resolved chips sit inside the row. */
export const WithFollowUpChips: Story = {
  args: { tabs: [{ label: 'Leads', count: 148, icon: 'tc:leads' }, { label: 'Follow-ups', count: 19, icon: 'vx:calendar-tick' }], value: 'Follow-ups' },
  render: (a) => (
    <Tabs {...a}>
      <PillTabs variant="chip" tabs={[{ label: 'Unresolved', count: 12 }, { label: 'Resolved', count: 7 }]} value="Unresolved" />
    </Tabs>
  ),
};
/** Narrow container: the row scrolls horizontally. */
export const Scrollable: Story = {
  parameters: { width: 300 },
  args: { tabs: [{ label: 'Approved', count: 12, icon: 'vx:tick-square' }, { label: 'Pending', count: 3, icon: 'vx:clock' }, { label: 'Others', count: 1 }, { label: 'Withdrawn', count: 2 }], value: 'Pending' },
  render: (a) => <Live {...a} />,
};
