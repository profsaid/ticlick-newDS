import { Icon } from '@/components/atoms/Icon';
import { EmptyState } from '@/components/molecules/EmptyState';
import { DataTable } from '@/components/organisms/DataTable';
import type { DataTableColumn, TableRow } from '@/components/organisms/DataTable';
import { NameCell, StatusCell } from '@/components/organisms/DataTable/cells';

export interface InterestedProgramRow extends TableRow {
  name: string;
  /** Program code under the name (`#PRG-2610`). */
  code?: string;
  status: string;
  start: string;
  end: string;
  stages: string;
  responses: number;
  /** The lead is enrolled in it: "Enrolled" pill instead of the remove button. */
  enrolled?: boolean;
}
export interface InterestedMajorRow extends TableRow {
  name: string;
  school: string;
  country: string;
  level: string;
  intake: string;
}
interface Common { /** Person's first name for the empty text. */ first: string; onAdd?: () => void }
export type ProgramsInterestedTabProps =
  | (Common & { kind: 'programs'; rows: InterestedProgramRow[]; onExport?: () => void; onRemove?: (id: string | number) => void })
  | (Common & { kind: 'majors'; rows: InterestedMajorRow[]; onRemove?: (id: string | number) => void });
const T = DataTable as unknown as <R extends TableRow>(p: React.ComponentProps<typeof DataTable<R>>) => JSX.Element;
const txt = (v: string) => <span className="cell">{v}</span>;
const Remove = ({ name, onClick }: { name: string; onClick?: () => void }) => (
  <button type="button" className="p-1 rounded hover:bg-red-50" aria-label={`Remove ${name}`} data-tip="Remove" onClick={onClick}><Icon name="v:trash" size={20} color="var(--c-red-600)" /></button>
);

/**
 * Programs Interested / Majors Interested tab of a lead (`lpProgs`, `lpMajs`): a card with the title and count, Add Program / Add Major (and Export), and the bare table or an empty state.
 * Adding opens the programs / majors picker (a menu owned by the page).
 */
export function ProgramsInterestedTab(props: ProgramsInterestedTabProps) {
  if (props.kind === 'majors') {
    const { rows, first, onAdd, onRemove } = props;
    const cols: DataTableColumn<InterestedMajorRow>[] = [
      { key: 'name', label: 'Major', icon: 'tc:course', width: 240, render: (r) => <span className="cell text-grey-900 font-medium">{r.name}</span> },
      { key: 'school', label: 'School', icon: 'tc:schools-catalog', width: 240, render: (r) => txt(r.school) },
      { key: 'country', label: 'Country', icon: 'vx:note-text', width: 150, render: (r) => txt(r.country) },
      { key: 'level', label: 'Level', icon: 'tc:degree-level', width: 134, render: (r) => txt(r.level) },
      { key: 'intake', label: 'Next intake', icon: 'tc:intake', width: 180, render: (r) => txt(r.intake) },
      { key: 'act', label: 'Actions', width: 130, render: (r) => <Remove name={r.name} onClick={() => onRemove?.(r.id)} /> },
    ];
    return (
      <div className="card !rounded-xl overflow-hidden">
        <div className="p-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-medium text-grey-1000">Majors Interested <span className="text-base text-grey-600 font-normal">({rows.length})</span></h2>
          <button type="button" className="btn btn-w h-10 px-4" aria-haspopup="menu" aria-expanded="false" onClick={onAdd}><Icon name="v:plus" size={16} />Add Major</button>
        </div>
        {rows.length ? <T<InterestedMajorRow> variant="bare" columns={cols} rows={rows} /> : <div className="border-t border-primary-100"><EmptyState title="No majors yet" description={`Add the majors ${first} is interested in.`} /></div>}
      </div>
    );
  }
  const { rows, first, onAdd, onExport, onRemove } = props;
  const cols: DataTableColumn<InterestedProgramRow>[] = [
    { key: 'name', label: 'Program', icon: 'tc:program-catalog', width: 240, render: (r) => <NameCell variant="plain" name={r.name} code={r.code ?? ""} />, text: (r) => r.name },
    { key: 'status', label: 'Status', icon: 'vx:note-text', width: 142, render: (r) => <StatusCell value={r.status} />, text: (r) => r.status },
    { key: 'start', label: 'Start Date', icon: 'vx:note-text', width: 172, render: (r) => txt(r.start) },
    { key: 'end', label: 'End Date', icon: 'vx:note-text', width: 157, render: (r) => txt(r.end) },
    { key: 'stages', label: 'Stages Number', icon: 'vx:note-text', width: 195, render: (r) => <span className="tnum">{r.stages}</span> },
    { key: 'responses', label: 'Responses', icon: 'vx:message-question', width: 165, render: (r) => <span className="pill !h-8 !px-3 !text-sm bg-secondary-100 text-secondary-1100">{r.responses} <Icon name="v:p2u" size={16} /></span> },
    { key: 'act', label: 'Actions', render: (r) => (r.enrolled
      ? <span className="pill !h-7 bg-green-100 text-green-700 gap-1" data-tip="Enrolled — can’t be removed"><Icon name="v:tickCircle" size={14} color="var(--c-green-500)" />Enrolled</span>
      : <Remove name={r.name} onClick={() => onRemove?.(r.id)} />) },
  ];
  return (
    <div className="card !rounded-xl overflow-hidden">
      <div className="p-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-medium text-grey-1000">Interested Programs <span className="text-base text-grey-600 font-normal">({rows.length})</span></h2>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-w h-10 px-4" aria-haspopup="menu" aria-expanded="false" onClick={onAdd}><Icon name="v:plus" size={16} />Add Program</button>
          <button type="button" className={`btn btn-w h-10 px-4 !border-secondary-300 ${rows.length ? '' : 'opacity-50 pointer-events-none'}`} disabled={!rows.length} onClick={onExport}><Icon name="v:export" size={18} color="var(--c-secondary-1000)" />Export</button>
        </div>
      </div>
      {rows.length ? <T<InterestedProgramRow> variant="bare" columns={cols} rows={rows} /> : (
        <div className="border-t border-primary-100">
          <EmptyState title="No interested programs yet" description={`Add a program to show what ${first} is interested in.`} />
          <div className="flex justify-center pb-10"><button type="button" className="btn btn-p h-10 px-4" aria-haspopup="menu" aria-expanded="false" onClick={onAdd}><Icon name="v:plus" size={16} color="var(--c-white)" />Add Program</button></div>
        </div>
      )}
    </div>
  );
}
