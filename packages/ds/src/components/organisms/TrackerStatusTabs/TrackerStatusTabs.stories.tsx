import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TrackerStatusTabs, TrackerExitedSwitch } from './TrackerStatusTabs';
import type { TrackerView } from './TrackerStatusTabs';

/** The prototype's Tracker counts for "Travel in Turkey": Active participants per stage, then the three status tabs. */
const STAGES = [{ stage: 'Profile', count: 94 }, { stage: 'Ticket', count: 66 }, { stage: 'Interview', count: 49 }, { stage: 'Visa', count: 35 }, { stage: 'Travel', count: 18 }];
const COUNTS = { Completed: 6, Exited: 19, Archived: 13 };

const meta = {
  title: 'Organisms/TrackerStatusTabs',
  component: TrackerStatusTabs,
  parameters: { layout: 'padded' },
  // the prototype's tab row sits first in the page card: `#page .tbl-page .card > .tabrow`
  decorators: [(S) => <div id="page" style={{ width: 1248 }}><div className="p-6 tbl-page"><div className="card overflow-hidden"><S /></div></div></div>],
  args: { stages: STAGES, counts: COUNTS, stage: 'Profile', view: 'Active' },
  argTypes: { view: { control: 'inline-radio', options: ['Active', 'Completed', 'Exited', 'Archived'] }, onStageChange: { action: 'stage' }, onViewChange: { action: 'view' } },
} satisfies Meta<typeof TrackerStatusTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Active view: a stage tab is selected (underline); Completed (green), Exited (red) and Archived (grey) wait after the divider, each with border, icon and count. */
export const ActiveStage: Story = {};
/** Another stage selected. */
export const ActiveOtherStage: Story = { args: { stage: 'Interview' } };
/** Completed selected: solid green fill, white text; no stage tab is selected. */
export const CompletedSelected: Story = { args: { view: 'Completed' } };
/** Exited selected: solid red fill. */
export const ExitedSelected: Story = { args: { view: 'Exited' } };
/** Archived selected: solid grey fill. */
export const ArchivedSelected: Story = { args: { view: 'Archived' } };
/** 9 Dec: a withdrawal request is waiting — red count on the Exited tab. */
export const PendingRequests: Story = { args: { pending: 1 } };
/** 9 Dec: Exited selected with a request waiting (the count turns white on the solid red tab). */
export const ExitedSelectedPending: Story = { args: { view: 'Exited', pending: 1 } };
/** 9 Dec: the Exited / Pending switch at the start of the table toolbar (Exited tab only). */
export const ExitedSwitch: Story = { render: () => { const [v, setV] = useState<'exited' | 'pending'>('pending'); return <TrackerExitedSwitch value={v} exited={19} pending={1} onChange={setV} />; } };
/** Nothing completed, exited or archived yet: counts of 0 stay visible. */
export const NoStatusRecords: Story = { args: { counts: { Completed: 0, Exited: 0, Archived: 0 } } };
/** Wired: stage tabs and status tabs switch the view. */
export const Interactive: Story = {
  render: (a) => {
    const [stage, setStage] = useState('Profile');
    const [view, setView] = useState<TrackerView>('Active');
    return <TrackerStatusTabs {...a} stage={stage} view={view} onStageChange={(s) => { setStage(s); setView('Active'); }} onViewChange={setView} />;
  },
};
