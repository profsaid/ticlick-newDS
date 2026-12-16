import { Icon } from '@/components/atoms/Icon';
import type { ReactNode } from 'react';
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { DataTable } from './DataTable';
import type { DataTableProps } from './DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { BulkActionBar } from '@/components/organisms/BulkActionBar';
import { LEADS, LEAD_COLUMNS, PROGRAMS, PROGRAM_COLUMNS, FOLLOWUPS, FOLLOWUP_COLUMNS, TRACKER, TRACKER_COLUMNS, TRACKER_STATUS_SAMPLE, trackerColumns, trackerRowsFor } from './samples';
import { TrackerStatusTabs } from '@/components/organisms/TrackerStatusTabs';
import type { TrackerView } from '@/components/organisms/TrackerStatusTabs';
import type { LeadRow, FollowRow, TrackerRow } from './samples';
import type { DataTableColumn } from './types';
import type { TableRow } from './types';

const meta = {
  title: 'Organisms/DataTable',
  component: DataTable,
  parameters: { layout: 'padded' },
  // the prototype's table lives inside `#page`: the open-row (`pv-on`) tint is scoped to it
  decorators: [(S) => <TooltipProvider><div style={{ width: 1248 }}><S /></div></TooltipProvider>],
} satisfies Meta<typeof DataTable>;
export default meta;
type Story = StoryObj;
/** A list page as the prototype lays it out at 1512: `#page > .tbl-page > .card`, 1248 px wide, the table scrolling inside the card. */
const PageFrame = ({ height, children }: { height: number; children: ReactNode }) => (
  <div id="page" style={{ width: 1248, height, overflow: 'auto' }}><div className="p-6 pb-8 tbl-page"><div className="card overflow-hidden" style={{ height }}>{children}</div></div></div>
);
const T = DataTable as unknown as <R extends TableRow>(p: DataTableProps<R>) => JSX.Element;

/** Leads page: toolbar, the table (25 rows of the prototype's own data) and the pager, in the page card (1248 px wide, as in the prototype at 1512). */
export const Leads: Story = { render: () => <PageFrame height={853}><TableToolbar variant="leads" addLabel="Add Leads" /><T<LeadRow> variant="page" columns={LEAD_COLUMNS} rows={LEADS} /></PageFrame> };
/** Leads in the object-table card (`objTbl`, rounded). */
export const LeadsWithToolbar: Story = { render: () => <T<LeadRow> columns={LEAD_COLUMNS} rows={LEADS} toolbar={<TableToolbar variant="leads" addLabel="Add Leads" />} /> };
/** Follow-ups page (`leads/follow-ups`, Unresolved tab): the prototype's own 25 rows, 17 columns, in the page card. */
export const FollowUps: Story = { render: () => <PageFrame height={729 + 61 + 63}><TableToolbar variant="leads" showAdd={false} /><T<FollowRow> variant="page" columns={FOLLOWUP_COLUMNS} rows={FOLLOWUPS} /></PageFrame> };
const STAGES = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];
/** The Tracker page card (13 Dec): the tab row with the stage tabs and Completed · Exited, the toolbar, the table. */
const TrackerPage = ({ view, rows, columns }: { view: TrackerView; rows: TrackerRow[]; columns: DataTableColumn<TrackerRow>[] }) => {
  const n = (st: string) => TRACKER.filter((r) => r.stage === st).length;
  const cnt = (v: 'Completed' | 'Exited') => trackerRowsFor(v).length;
  return (
    <PageFrame height={853}>
      <TrackerStatusTabs stages={STAGES.map((stage) => ({ stage, count: n(stage) }))} stage="Profile" view={view} counts={{ Completed: cnt('Completed'), Exited: cnt('Exited') }} />
      <TableToolbar variant="participants" layout="table" extra={<button type="button" className="btn btn-p h-10 px-4"><Icon name="v:plus" size={18} />Add</button>} />
      <T<TrackerRow> variant="page" columns={columns} rows={rows} />
    </PageFrame>
  );
};
/** CE Tracker page (`#tracker`, Active view): the prototype's own 25 rows and 22 columns (v1.1.0 adds "Participant status" after Stage; Actions = Preview + ⋮), invoice, program dates, placement, application, documents. */
export const CETracker: Story = { render: () => <PageFrame height={853}><TableToolbar variant="participants" layout="table" extra={<button type="button" className="btn btn-p h-10 px-4"><Icon name="v:plus" size={18} />Add</button>} /><T<TrackerRow> variant="page" columns={TRACKER_COLUMNS} rows={TRACKER} /></PageFrame> };
/** Tracker, Active view with the two rows that have a withdrawal request: orange "Withdrawal requested" under the name and the amber dot in the status tag. */
export const CETrackerWithdrawalRequests: Story = {
  render: () => <PageFrame height={853}><TableToolbar variant="participants" layout="table" /><T<TrackerRow> variant="page" columns={TRACKER_COLUMNS} rows={TRACKER.map((r) => ({ ...r, wreq: TRACKER_STATUS_SAMPLE[r.id]?.wreq ?? null }))} /></PageFrame>,
};
/** Tracker, Completed tab: Completed rows only (the pill under the name is left out; the status tag says it), ⋮ = Move back to active · Archive. */
export const CETrackerCompleted: Story = { render: () => <TrackerPage view="Completed" rows={trackerRowsFor('Completed')} columns={trackerColumns('Completed')} /> };
/** Tracker, Exited tab: each row shows `Exited · reason` in the status tag; ⋮ = Move back to active · Archive · Delete. */
export const CETrackerExited: Story = { render: () => <TrackerPage view="Exited" rows={trackerRowsFor('Exited')} columns={trackerColumns('Exited')} /> };
/** Tracker, Exited tab with the Archived filter set to Archived (13 Dec: Archived is the last Filter panel field, no tab): archived rows (archive-box mark in the tag); ⋮ = Unarchive (· Delete for Exited). */
export const CETrackerArchived: Story = { render: () => <TrackerPage view="Exited" rows={trackerRowsFor('Archived')} columns={trackerColumns('Archived')} /> };
/** Tracker, Active tab, row ⋮ menu open on an Active row: Mark as complete · Mark as exit. */
export const CETrackerRowMenuActive: Story = { render: () => <TrackerPage view="Active" rows={TRACKER} columns={trackerColumns('Active', { actions: 'PX0' })} /> };
/** Tracker, Exited tab, row ⋮ menu open: Move back to active · Archive · Delete. */
export const CETrackerRowMenuExited: Story = { render: () => <TrackerPage view="Exited" rows={trackerRowsFor('Exited')} columns={trackerColumns('Exited', { actions: 'PX40' })} /> };
/** Tracker, archived row (Archived filter), ⋮ menu open: Unarchive · Delete. */
export const CETrackerRowMenuArchived: Story = { render: () => <TrackerPage view="Exited" rows={trackerRowsFor('Archived')} columns={trackerColumns('Archived', { actions: 'PX210' })} /> };
/** Tracker, Completed tab, status tag menu open (press the tag): who completed it and when, Move back to active. */
export const CETrackerStatusTagMenu: Story = { render: () => <TrackerPage view="Completed" rows={trackerRowsFor('Completed')} columns={trackerColumns('Completed', { status: 'PX0' })} /> };
/** Programs page (Exchange): the prototype's 40 programs, 25 per page. */
export const Programs: Story = { render: () => <PageFrame height={902}><TableToolbar variant="list" addLabel="Add" /><T variant="page" columns={PROGRAM_COLUMNS} rows={PROGRAMS} /></PageFrame> };
/** List table without toolbar, in a card (`compact`). */
export const Compact: Story = { render: () => <T columns={PROGRAM_COLUMNS} rows={PROGRAMS} variant="compact" /> };
/** Bare table, as in a profile tab (`bare`). */
export const BareProfileTable: Story = { render: () => <T columns={PROGRAM_COLUMNS.slice(0, 4).concat(PROGRAM_COLUMNS[6])} rows={PROGRAMS.slice(0, 3)} variant="bare" /> };
/** Header: type icon, sort (ascending), column funnel and resize handle. */
export const HeaderSorted: Story = { render: () => <T<LeadRow> columns={LEAD_COLUMNS} rows={LEADS} variant="compact" sort={{ key: 'name', dir: 1 }} /> };
/** Header: descending sort and an active column filter. */
export const HeaderDescendingFiltered: Story = { render: () => <T<LeadRow> columns={LEAD_COLUMNS} rows={LEADS} variant="compact" sort={{ key: 'name', dir: -1 }} filters={{ assigned: ['Aya Alaa'] }} /> };
/** Row states (inside `#page`, which scopes the open-row tint): selected (rows 1 and 3), duplicate (3rd), archived (5th), open in the side panel (2nd). */
export const RowStates: Story = { render: () => <div id="page"><T<LeadRow> columns={LEAD_COLUMNS} rows={LEADS} variant="compact" selection={['L0', 'L2']} openRowId="L1" bulkBar={false} /></div> };
/** Rows selected: the bulk bar (drawn inline here). */
export const SelectedWithBulkBar: Story = { render: () => <T<LeadRow> columns={LEAD_COLUMNS} rows={LEADS} variant="compact" selection={['L0', 'L1', 'L3']} bulkBar={<BulkActionBar count={3} table="leads" inline />} /> };
/** Pinned columns (Status, Ranks) sit after the name column and stay while the table scrolls sideways; edge shadows show on scroll. */
export const PinnedColumns: Story = { render: () => <div style={{ width: 900 }}><T<LeadRow> columns={LEAD_COLUMNS.map((c) => (c.key === 'status' || c.key === 'rank' ? { ...c, pinned: true } : c))} rows={LEADS} variant="compact" /></div> };
/** Grouped by Ranks: sticky group rows with counts; the first group is collapsed. */
export const GroupedByRank: Story = { render: () => <T<LeadRow> columns={LEAD_COLUMNS} rows={LEADS} variant="compact" groupBy="rank" collapsedGroups={['Cold']} /> };
/** Sub-rows (`tr.sa-sub`) under a row. */
export const SubRows: Story = {
  render: () => <T<LeadRow> columns={LEAD_COLUMNS} rows={LEADS.slice(0, 4)} variant="compact" renderSubRows={(r, span) => (r.id === 'L0' ? <tr className="sa-sub"><td colSpan={span}><div className="p-4 text-sm text-grey-700">Sub-rows of {r.name}</div></td></tr> : null)} />,
};
/** No data. */
export const EmptyNoData: Story = { render: () => <T columns={PROGRAM_COLUMNS} rows={[]} variant="compact" /> };
/** Search with no result. */
export const EmptySearch: Story = { render: () => <T columns={PROGRAM_COLUMNS} rows={[]} variant="compact" query="zzz" /> };
/** Filters with no result. */
export const EmptyFilters: Story = { render: () => <T columns={PROGRAM_COLUMNS} rows={PROGRAMS} variant="compact" filters={{ status: ['Archived'] }} /> };
/** Search and filters together. */
export const EmptySearchAndFilters: Story = { render: () => <T columns={PROGRAM_COLUMNS} rows={PROGRAMS} variant="compact" query="zzz" filters={{ status: ['Archived'] }} /> };
/** Loading: six skeleton rows. */
export const Loading: Story = { render: () => <T columns={PROGRAM_COLUMNS} rows={PROGRAMS} variant="compact" loading /> };
/** Truncation: long values end in an ellipsis and show in full on hover. */
export const Truncation: Story = {
  render: () => <T columns={PROGRAM_COLUMNS.slice(0, 2)} rows={[{ id: 1, name: 'A very long program name that does not fit in the column at all', code: 'PRG-1', status: 'Active', start: '', deadline: '', stages: 1, responses: 1, partners: 0 }]} variant="compact" />,
};
/** Controlled: sort, selection and page are held by the story. */
export const Controlled: Story = {
  render: () => {
    const [sel, setSel] = useState<(string | number)[]>([]);
    return <T<LeadRow> columns={LEAD_COLUMNS} rows={LEADS} variant="compact" selection={sel} onSelectionChange={setSel} />;
  },
};
