import type { Meta, StoryObj } from '@storybook/react';
import { ColumnFilterPopover } from './ColumnFilterPopover';

const meta = { title: 'Organisms/ColumnFilterPopover', component: ColumnFilterPopover, parameters: { layout: 'padded' }, decorators: [(S) => <div style={{ width: 300 }}><S /></div>] } satisfies Meta<typeof ColumnFilterPopover>;
export default meta;
type Story = StoryObj<typeof meta>;
const opts = [['Aya Alaa', 12], ['Saad Mohamed', 9], ['Mohamed Ali', 7], ['Ahmed Mashaikh', 5], ['Hana Adel', 3], ['Karim Said', 2]].map(([value, count]) => ({ value: value as string, count: count as number }));
export const ChoiceList: Story = { args: { title: 'Assigned to', options: opts.slice(0, 4), selected: ['Aya Alaa'] } };
export const ChoiceWithSearchAndNone: Story = { args: { title: 'Assigned to', options: opts, noneCount: 4, selected: ['Aya Alaa', '__none'] } };
export const ChoiceNoMatches: Story = { args: { title: 'Assigned to', options: opts, defaultQuery: 'zzz' } };
export const DatePresets: Story = { args: { variant: 'date', title: 'Created Date', noDateCount: 3 } };
export const DateExactChosen: Story = { args: { variant: 'date', title: 'Created Date', date: 'eq:2026-11-28', noDateCount: 3 } };
export const NotesWithNumberOfNotes: Story = { args: { variant: 'notes', title: 'Lead Notes', noteCounts: [0, 1, 2, 4], noteSelected: ['1 note'], noDateCount: 3 } };
/** The Leads table's "Assigned to" filter with the prototype's own counts (1,385 leads). */
export const ChoiceLeadsAssignedTo: Story = { args: { title: 'Assigned to', options: [{ value: 'Saad Mohamed', count: 347 }, { value: 'Ahmad Al-Mashaikh', count: 346 }, { value: 'Aya Alaa', count: 346 }, { value: 'Mohamed Saeed', count: 346 }] } };
/** The Leads table's "Lead Notes" filter with the prototype's own data. */
export const NotesLeadsLeadNotes: Story = { args: { variant: 'notes', title: 'Lead Notes', noteCounts: [0, 1, 2], noDateCount: 692 }, decorators: [(S) => <div style={{ width: 280 }}><S /></div>] };
/** The Leads table's "Created Date" filter (no undated leads). */
export const DateLeadsCreated: Story = { args: { variant: 'date', title: 'Created Date', noDateCount: 0 } };
