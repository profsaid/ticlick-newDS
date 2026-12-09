import { createContext, useContext, type CSSProperties } from 'react';
import { renderCell, type CellDesc } from './cells';

/** Which student rows of SA Applications are open, and the toggle — read by the chevron cell (`satog`) and by the sub-row table. */
export const SubRowsContext = createContext<{ open: Set<string>; toggle: (id: string) => void } | null>(null);
export const useSubRows = () => useContext(SubRowsContext);

export interface SubRowsFile { cols: Array<{ label: string; w: number }>; rows: Record<string, Array<{ id: string; cells: CellDesc[] }>> }

/** The nested table the prototype opens under a student (`tr.sa-sub` → `.sa-sub-card` → `table.sa-st`): one row per school application, 14 columns. */
export function SaSubTable({ studentId, file, span }: { studentId: string; file: SubRowsFile; span: number }) {
  const rows = file.rows[studentId];
  if (!rows?.length) return null;
  const width = file.cols.reduce((n, c) => n + c.w, 0);
  return (
    <tr data-for={studentId} className="sa-sub">
      <td colSpan={span}>
        <div className="sa-sub-in">
          <div className="sa-sub-card">
            <div className="sa-sub-scroll">
              <table className="sa-st" style={{ minWidth: width, ['--thh' as string]: '44px' } as CSSProperties}>
                <colgroup>{file.cols.map((c) => <col key={c.label} style={{ width: c.w }} />)}</colgroup>
                <thead><tr>{file.cols.map((c, i) => <th key={c.label} className={i === 2 ? 'pin-last' : undefined}>{c.label}</th>)}</tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} data-ua={r.id}>{r.cells.map((c, i) => <td key={file.cols[i]?.label ?? i} className={i === 2 ? 'pin-last' : undefined}>{renderCell(c)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}
