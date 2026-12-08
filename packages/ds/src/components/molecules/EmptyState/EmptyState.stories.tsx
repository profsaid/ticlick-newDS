import type { Meta, StoryObj } from '@storybook/react';
import { EmptyState, LockedStageEmpty } from './EmptyState';
import { NotificationEmpty } from '@/components/molecules/NotificationCard';
import { Button } from '@/components/atoms/Button';

const meta = {
  title: 'Molecules/EmptyState',
  component: EmptyState,
  decorators: [(S) => <div style={{ width: 640 }}><S /></div>],
  args: { title: 'No notes yet', description: 'Add a note, with an optional follow-up date.' },
  argTypes: {
    icon: { control: 'text' },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    surface: { control: 'inline-radio', options: ['none', 'card', 'wcard'] },
    titleSize: { control: 'inline-radio', options: ['base', 'plain'] },
    table: { control: 'boolean' },
    descriptionMaxWidth: { control: 'number' },
    actions: { control: false },
  },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "No notes yet" (`emptyT`) inside a card, Notes tab. */
export const NoNotesYet: Story = { render: (a) => <div className="card !rounded-xl"><EmptyState {...a} /></div> };
/** "No tasks yet", Tasks tab. */
export const NoTasksYet: Story = { args: { title: 'No tasks yet', description: 'Add a task for this lead.' }, render: (a) => <div className="card !rounded-xl"><EmptyState {...a} /></div> };
/** "No placements yet", Placements tab. */
export const NoPlacementsYet: Story = { args: { title: 'No placements yet', description: 'Create a placement to assign a host company.' }, render: (a) => <div className="card !rounded-xl"><EmptyState {...a} /></div> };
/** Table, search with no match: "No results for “…”" and Clear search. */
export const NoResults: Story = {
  args: { table: true, size: 'lg', icon: 'v:search', title: 'No results for “zzz”', description: 'Check the spelling or try another word.', actions: <div className="flex gap-2 mt-2"><Button variant="white" size="40">Clear search</Button></div> },
};
/** Table, search with no match while filters are on: both buttons. */
export const NoResultsWithFilters: Story = {
  args: { table: true, size: 'lg', icon: 'v:search', title: 'No results for “zzz”', description: 'Check the spelling, or clear the filters — they are on too.', actions: <div className="flex gap-2 mt-2"><Button variant="white" size="40">Clear search</Button><Button variant="white" size="40">Clear filters</Button></div> },
};
/** Table, filters only. */
export const NoRecordsMatchTheseFilters: Story = {
  args: { table: true, size: 'lg', icon: 'v:search', title: 'No records match these filters', description: 'Change or clear the filters to see more.', actions: <div className="flex gap-2 mt-2"><Button variant="white" size="40">Clear filters</Button></div> },
};
/** Table with no rows at all (prototype marks the copy as a GAP: per-table wording is not designed). */
export const NothingHereYet: Story = { args: { table: true, size: 'lg', icon: 'v:note', title: 'Nothing here yet', description: 'Records added to this list will appear here.' } };
/** "No stages yet" in the program wizard: wcard with an action. */
export const NoStagesYet: Story = {
  args: {
    surface: 'wcard', size: 'lg', icon: 'v:layers', titleSize: 'plain', title: 'No stages yet', descriptionMaxWidth: 420,
    description: 'Stages are the steps your participants go through in this program. Add your first stage to start building the journey.',
    actions: <Button size="48" iconLeft="v:plus" iconSize={16} className="mt-2">Add Stage</Button>,
  },
};
/** Appointments tab with no upcoming meeting. */
export const NoUpcomingMeetingFound: Story = {
  args: { surface: 'card', icon: 'v:calendar', titleSize: 'plain', title: 'No upcoming meeting found!', description: undefined, actions: <Button size="40" iconLeft="v:plus" iconSize={16} className="mt-1">Add Appointment</Button> },
};
/** Appointments tab with a date range that has nothing. */
export const NoMeetingInDateRange: Story = {
  args: { surface: 'card', icon: 'v:calendar', titleSize: 'plain', title: 'No upcoming meeting found!', description: 'Nothing in the selected date range.', actions: <Button variant="white" size="40" className="mt-1">Clear date range</Button> },
};
/** Notifications panel (`.ntf-e`): bell illustration. */
export const NoNotificationsYet: Story = { render: () => <div style={{ width: 360, height: 420, display: 'flex', flexDirection: 'column' }}><NotificationEmpty /></div> };
/** Visa Info tab while the visa stage is locked. */
export const VisaStageLocked: Story = { render: () => <LockedStageEmpty /> };
