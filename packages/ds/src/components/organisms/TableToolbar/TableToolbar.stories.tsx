import type { Meta, StoryObj } from '@storybook/react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { TableToolbar } from './TableToolbar';
import { groupByMenuItems } from './groupBy';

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

/** Group by menu of the CE Tracker (7 Dec): None, Stage, Visa status, Assigned to, Placement, Partner, Sponsor. */
export const GroupByMenuTracker: Story = { render: () => <div><DropdownMenu items={groupByMenuItems('ceTrack')} current="None" /></div> };
/** Group by menu of the CE Placements (7 Dec): None, Placement status, Sponsor, Assigned to, Visa status. */
export const GroupByMenuPlacements: Story = { render: () => <div><DropdownMenu items={groupByMenuItems('cePlace')} current="None" /></div> };

/** v1.2.0 fit: the toolbar never wraps. Step 1 — the search folds to its icon (click it or press / to open; it stays open while it has text). */
export const FitSearchFolded: Story = { parameters: { layout: 'fullscreen' }, render: () => <div style={{ width: 700 }}><TableToolbar variant="leads" addLabel="Add Leads" /></div> };
/** Step 2 — Group by and Saved Views also show only their icon (tooltip = label). */
export const FitGroupAndViewsIcon: Story = { parameters: { layout: 'fullscreen' }, render: () => <div style={{ width: 590 }}><TableToolbar variant="leads" addLabel="Add Leads" /></div> };
/** Step 3 — Filter and the buttons on the right show only their icon. */
export const FitAllIcons: Story = { parameters: { layout: 'fullscreen' }, render: () => <div style={{ width: 480 }}><TableToolbar variant="leads" addLabel="Add Leads" /></div> };
/** Searching keeps the search open even when the toolbar is tight. */
export const FitSearchOpenWithText: Story = { parameters: { layout: 'fullscreen' }, render: () => <div style={{ width: 700 }}><TableToolbar variant="leads" addLabel="Add Leads" query="omar" /></div> };
