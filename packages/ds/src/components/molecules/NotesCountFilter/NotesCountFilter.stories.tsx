import type { Meta, StoryObj } from '@storybook/react';
import { NotesCountFilter } from './NotesCountFilter';

const meta = {
  title: 'Molecules/NotesCountFilter',
  component: NotesCountFilter,
  args: { counts: [0, 1, 2], selected: [], date: '', noDateCount: 692, showDates: true },
  argTypes: {
    counts: { control: 'object' },
    selected: { control: 'object' },
    date: { control: 'text' },
    noDateCount: { control: 'number' },
    showDates: { control: 'boolean' },
    anchor: { control: false },
    onSelectedChange: { control: false },
    onDateChange: { control: false },
    onClear: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof NotesCountFilter>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing picked: date presets, "No date" and the counts that exist. Clear Selection is off. */
export const Default: Story = {};
/** Two counts picked; the footer lists them. */
export const CountsPicked: Story = { args: { selected: ['No notes', '2 notes'] } };
/** A date preset and a count picked together. */
export const DatePresetAndCount: Story = { args: { date: 'l7', selected: ['1 note'] } };
/** Exact date mode with its date field. */
export const ExactDate: Story = { args: { date: 'eq:2026-11-28' } };
/** "No date" chosen. */
export const NoDate: Story = { args: { date: 'none' } };
/** Counts only (a column that has no dates). */
export const CountsOnly: Story = { args: { showDates: false } };
/** Many counts: the list scrolls after 180 px. */
export const ManyCounts: Story = { args: { counts: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } };
