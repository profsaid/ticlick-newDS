import { Icon } from '@/components/atoms/Icon';
import { DataTable } from '@/components/organisms/DataTable';
import type { DataTableColumn, TableRow } from '@/components/organisms/DataTable';
import { SchoolCell, StatusCell } from '@/components/organisms/DataTable/cells';

export interface UniversityApplicationsTabRow extends TableRow {
  school: string;
  city: string;
  major: string;
  intake: string;
  status: string;
  submitted: string;
}
export interface UniversityApplicationsTabProps {
  rows: UniversityApplicationsTabRow[];
  onAdd?: () => void;
}
const T = DataTable as unknown as <R extends TableRow>(p: React.ComponentProps<typeof DataTable<R>>) => JSX.Element;
const txt = (v: string) => <span className="cell">{v}</span>;
const COLUMNS: DataTableColumn<UniversityApplicationsTabRow>[] = [
  { key: 'school', icon: 'vx:building', label: 'School', width: 290, render: (r) => <SchoolCell school={r.school} city={r.city} /> },
  { key: 'major', width: 212, icon: 'vx:book', label: 'Major', render: (r) => txt(r.major) },
  { key: 'intake', width: 213, icon: 'vx:calendar', label: 'Intake', render: (r) => <>{r.intake}</> },
  { key: 'status', width: 211, icon: 'vx:status', label: 'Status', render: (r) => <StatusCell value={r.status} />, text: (r) => r.status },
  { key: 'submitted', icon: 'vx:calendar', label: 'Submitted', render: (r) => <>{r.submitted}</> },
];

/** Universities Applications tab (Study Abroad profile, `saProfBody`): title with count, Add, and the bare table of school applications. */
export function UniversityApplicationsTab({ rows, onAdd }: UniversityApplicationsTabProps) {
  return (
    <div className="card !rounded-xl overflow-hidden">
      <div className="p-4 flex items-center justify-between">
        <h2 className="text-xl font-medium text-grey-1000">Universities Applications ({rows.length})</h2>
        <button type="button" className="btn btn-p h-10 px-4" onClick={onAdd}><Icon name="v:plus" size={18} />Add</button>
      </div>
      <T<UniversityApplicationsTabRow> variant="bare" columns={COLUMNS} rows={rows} />
    </div>
  );
}
