import { Tag, type TagTone } from '@/components/atoms/Tag';
import { fmtDate, intakeDate, intakeLong, intakeStatus, type Intake } from '../_shared/saData';
import '../_shared/sa-base.css';
import './IntakesTable.css';

const TONE: Record<'open' | 'soon' | 'closed', TagTone> = { open: 'green-dark', soon: 'blue', closed: 'grey' };

export interface IntakesTableProps {
  /** Intakes of the program, in any order (sorted by start date). */
  intakes: Intake[];
}

/** "Intakes and deadlines" table of the program page: intake, opening date, non-EU deadline and open / soon / closed status (`ScreenProgram`). */
export function IntakesTable({ intakes }: IntakesTableProps) {
  const rows = intakes.slice().sort((a, b) => intakeDate(a.label).getTime() - intakeDate(b.label).getTime());
  return (
    <section className="sa-root col g12">
      <h2 className="h18i">Intakes and deadlines</h2>
      <div className="mtable tscroll">
        <table>
          <thead><tr><th>Intake</th><th>Application opens</th><th>Deadline, non-EU</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((i) => {
              const st = intakeStatus(i);
              return (
                <tr key={i.label}>
                  <td>{intakeLong(i.label)}</td><td>{fmtDate(i.opens)}</td><td>{fmtDate(i.deadline)}</td>
                  <td><Tag tone={TONE[st.k]} size="xs" className="!text-xs !px-2">{st.label}</Tag></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
