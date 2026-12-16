import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TrackerStatusTabs } from './TrackerStatusTabs';
import type { TrackerView } from './TrackerStatusTabs';

/** The prototype's Tracker counts for "Travel in Turkey" (13 Dec): Active participants per stage, then Completed and Exited (archived left out), 1 pending withdrawal request. */
const STAGES = [{ stage: 'Profile', count: 94 }, { stage: 'Ticket', count: 66 }, { stage: 'Interview', count: 49 }, { stage: 'Visa', count: 35 }, { stage: 'Travel', count: 18 }];
const COUNTS = { Completed: 6, Exited: 19 };

const meta = {
  title: 'Organisms/TrackerStatusTabs',
  component: TrackerStatusTabs,
  parameters: { layout: 'padded' },
  // the prototype's tab row sits first in the page card: `#page .tbl-page .card > .tabrow`
  decorators: [(S) => <div id="page" style={{ width: 1248 }}><div className="p-6 tbl-page"><div className="card overflow-hidden"><S /></div></div></div>],
  args: { stages: STAGES, counts: COUNTS, pending: 1, stage: 'Profile', view: 'Active' },
  argTypes: { view: { control: 'inline-radio', options: ['Active', 'Completed', 'Exited'] }, onStageChange: { action: 'stage' }, onViewChange: { action: 'view' }, onPendingChange: { action: 'pending' } },
} satisfies Meta<typeof TrackerStatusTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Active view: a stage tab is selected (underline); Completed (green) and Exited (red, with the red count of pending requests) wait after the divider. */
export const ActiveStage: Story = {};
/** Another stage selected. */
export const ActiveOtherStage: Story = { args: { stage: 'Interview' } };
/** Completed selected: green text and underline; no stage tab is selected. */
export const CompletedSelected: Story = { args: { view: 'Completed' } };
/** Exited selected, Pending sub-tab (orange) chosen — how Exited opens. */
export const ExitedPending: Story = { args: { view: 'Exited', pendingOn: true } };
/** Exited selected, Confirmed sub-tab chosen. */
export const ExitedConfirmed: Story = { args: { view: 'Exited', pendingOn: false } };
/** No requests and nothing completed or exited yet: counts of 0 stay visible, no red count. */
export const NoStatusRecords: Story = { args: { counts: { Completed: 0, Exited: 0 }, pending: 0 } };
/** Wired: stage tabs, status tabs and the sub-tabs switch the view. */
export const Interactive: Story = {
  render: (a) => {
    const [stage, setStage] = useState('Profile');
    const [view, setView] = useState<TrackerView>('Active');
    const [pend, setPend] = useState(true);
    return <TrackerStatusTabs {...a} stage={stage} view={view} pendingOn={pend} onStageChange={(s) => { setStage(s); setView('Active'); }} onViewChange={(v) => { setView(v); setPend(v === 'Exited'); }} onPendingChange={setPend} />;
  },
};
