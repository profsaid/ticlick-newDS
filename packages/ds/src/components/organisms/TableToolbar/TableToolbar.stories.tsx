import type { Meta, StoryObj } from '@storybook/react';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { TableToolbar, type TableToolbarProps } from './TableToolbar';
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

/* ---- v1.2.0: the toolbar never wraps. The row measures itself and compacts in steps; each story gives the toolbar the width at which that step happens in the prototype (Leads, Ask Tia open). ---- */
/** The toolbar the way a page draws it: the first child of a table card (`.tbl-page > .card`), whose inner width is `width`. */
const Fit = ({ width, ...p }: { width: number } & TableToolbarProps) => <div className="tbl-page" style={{ width }}><div className="card" style={{ minHeight: 0 }}><TableToolbar {...p} /></div></div>;
/** Step 0 — enough room: nothing folded. */
export const FitFull: Story = { render: () => <Fit width={1021} variant="leads" addLabel="Add Leads" /> };
/** Step 1 — the search folds to its icon; it opens on click or `/` and stays open while it has text. */
export const FitStep1SearchFolded: Story = { render: () => <Fit width={681} variant="leads" addLabel="Add Leads" /> };
/** Step 2 — Group by and Saved Views show only their icon (tooltip = their label). */
export const FitStep2GroupAndViewsIcons: Story = { render: () => <Fit width={640} variant="leads" addLabel="Add Leads" /> };
/** Step 3 — Filter and the buttons on the right show only their icon. */
export const FitStep3FilterAndActionsIcons: Story = { render: () => <Fit width={500} variant="leads" addLabel="Add Leads" /> };
/** The folded search, open because it has text (it keeps its 220 px minimum, so the row compacts further). */
export const FitSearchOpen: Story = { render: () => <Fit width={640} variant="leads" addLabel="Add Leads" query="omar" /> };
/** List toolbar (Programs) at step 1 — the same steps as the Leads toolbar. */
export const FitListStep1: Story = { render: () => <Fit width={640} variant="list" addLabel="Add" /> };
/** Participants toolbar (Tracker) at step 3: the page's Add button folds to its icon; the Filter button opens a dialog and keeps its label. */
export const FitParticipantsStep3: Story = { render: () => <Fit width={500} variant="participants" layout="table" extra={<button type="button" className="btn btn-p h-10 px-4" data-act="addPart"><Icon name="v:plus" size={18} />Add</button>} /> };
