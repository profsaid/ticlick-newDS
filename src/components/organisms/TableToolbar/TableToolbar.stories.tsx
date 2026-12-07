import type { Meta, StoryObj } from '@storybook/react';
import { TableToolbar } from './TableToolbar';

const meta = { title: 'Organisms/TableToolbar', component: TableToolbar, parameters: { layout: 'padded' } } satisfies Meta<typeof TableToolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** `toolbar()`: Leads, Follow-ups, object tables. */
export const Leads: Story = { args: { variant: 'leads', addLabel: 'Add Leads' } };
export const LeadsSearching: Story = { args: { variant: 'leads', addLabel: 'Add Leads', query: 'omar', filterCount: 2, groupedBy: 'Ranks' } };
export const LeadsViewChosen: Story = { args: { variant: 'leads', addLabel: 'Add Leads', savedViews: { viewName: 'Website', system: true } } };
export const LeadsViewDirty: Story = { args: { variant: 'leads', addLabel: 'Add Leads', filterCount: 1, savedViews: { viewName: 'Hot leads', dirty: true } } };
export const LeadsFiltersOnly: Story = { args: { variant: 'leads', addLabel: 'Add Leads', filterCount: 1, savedViews: { filtersOn: true } } };
/** `tbar()`: list tables; Add only with a label, optional board toggle. */
export const List: Story = { args: { variant: 'list', addLabel: 'Create Program', board: true, groupable: false } };
export const ListNoAdd: Story = { args: { variant: 'list', groupable: false } };
/** The bar inside `paxPage`. */
export const Participants: Story = { args: { variant: 'participants', layout: 'table' } };
export const ParticipantsKanban: Story = { args: { variant: 'participants', layout: 'kanban', filterCount: 1 } };
