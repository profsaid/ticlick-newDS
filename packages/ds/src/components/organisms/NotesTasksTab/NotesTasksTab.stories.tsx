import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { NotesTasksTab } from './NotesTasksTab';

const meta: Meta<typeof NotesTasksTab> = {
  title: 'Organisms/NotesTasksTab',
  component: NotesTasksTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof NotesTasksTab>;

const NOTES = [
  { id: 'n1', author: 'Ahmad Al-Mashaikh', at: '22 Nov 2026', text: 'Asked about the visa interview dates — follow up on Thursday.' },
  { id: 'n2', author: 'Mohamed Saeed', at: '17 Nov 2026', text: 'Missing passport copy.' },
  { id: 'n3', author: 'Ahmad Al-Mashaikh', at: '9 Oct 2026', text: 'Prefers a program that starts in summer.' },
];
const TASKS = [
  { id: 't1', title: 'Send the visa checklist', due: '26 Nov 2026', by: 'Ahmad Al-Mashaikh' },
  { id: 't2', title: 'Collect the signed contract', done: true, by: 'Ahmad', resolvedAt: '22 Nov' },
];
/** Notes. */
export const Notes: Story = { args: { tab: 'Notes', notes: NOTES, tasks: TASKS } };
/** Tasks: one open, one done. */
export const Tasks: Story = { args: { tab: 'Tasks', notes: NOTES, tasks: TASKS } };
/** Nothing yet (the prototype has no empty wording for this tab: the list is just empty). */
export const Empty: Story = { args: { tab: 'Notes', notes: [], tasks: [] } };
