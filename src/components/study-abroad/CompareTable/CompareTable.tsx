import { clsx } from 'clsx';
import { IconButton } from '@/components/atoms/IconButton';
import { EligibilityChip } from '../EligibilityChip';
import { SaLogo } from '../_shared/SaLogo';
import { compareRows, SCHOOL, type EligStudent, type Program } from '../_shared/saData';
import '../_shared/sa-base.css';
import './CompareTable.css';

export interface CompareTableProps {
  /** Two or three programs, one per column. */
  programs: Program[];
  /** Student for the extra "Eligibility" row; without one the row is not shown. */
  student?: EligStudent | null;
  /** Only the rows where the programs differ (the "Show only difference" switch). */
  onlyDifferences?: boolean;
  /** Called by the remove button of a column. */
  onRemove?: (programId: string) => void;
}

/** Side-by-side table of two or three programs; rows that differ are highlighted (`ScreenCompare` table). */
export function CompareTable({ programs: ps, student = null, onlyDifferences, onRemove }: CompareTableProps) {
  const rows = compareRows(ps, student).filter((r) => !onlyDifferences || r.diff);
  return (
    <div className="sa-root cmp tscroll">
      <table>
        <thead>
          <tr>
            <th className="k" scope="col">Programs</th>
            {ps.map((p) => (
              <th key={p.id} scope="col">
                <div className="hd">
                  <span className="lg"><SaLogo school={SCHOOL[p.schoolId]} size={32} /></span>
                  <span className="col minw0">
                    <a className="s ell" href={'#school-' + p.schoolId}>{SCHOOL[p.schoolId].name}</a>
                    <a className="n ell" href={'#program-' + p.id}>{p.name}</a>
                  </span>
                  <IconButton variant="ghost" icon="v:closeC" iconSize={20} aria-label={'Remove ' + p.name} onClick={() => onRemove?.(p.id)} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k} className={clsx(r.diff && 'd')}>
              <th className="k" scope="row">{r.k}</th>
              {ps.map((p, i) => <td key={p.id}>{r.elig ? <EligibilityChip eligibility={r.elig[i]} short /> : r.vals[i]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
