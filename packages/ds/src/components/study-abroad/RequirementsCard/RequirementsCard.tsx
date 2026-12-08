import { KeyFact } from '../KeyFact';
import { money, upcoming, fmtDate, type Program } from '../_shared/saData';
import '../_shared/sa-base.css';
import './RequirementsCard.css';

export interface RequirementsCardProps {
  /** Program whose requirements are summarised. */
  program: Program;
  /** First-year cost used for "Budget needed" (from `costBreakdown(program).total`). */
  firstYearCost: number;
  /** Extra content under the facts (the "Check fit for a student" box). */
  children?: React.ReactNode;
}

/** "Requirements at a glance" card of the program page: degree, grade, English, budget, documents and deadline (`ScreenProgram` aside). */
export function RequirementsCard({ program: p, firstYearCost, children }: RequirementsCardProps) {
  const up = upcoming(p)[0];
  return (
    <section className="sa-root card2 facts shadowc">
      <h3 className="h18">Requirements at a glance</h3>
      <KeyFact icon="linear/bill" label="Degree" value={p.req.degree} />
      <KeyFact icon="linear/calculator" label="Minimum grade" value={'GPA ' + p.req.gpa.toFixed(1) + ' / 4.0'} />
      <KeyFact icon="linear/language-square" label="English" value={'IELTS ' + p.req.ielts.toFixed(1) + ' · TOEFL ' + p.req.toefl} />
      <KeyFact icon="linear/moneys" label="Budget needed" value={'≈ ' + money(firstYearCost, p.currency) + ' first year'} />
      <KeyFact icon="linear/document-text" label="Documents" value={p.docs.length + ' required'} />
      <KeyFact icon="linear/clock" label="Apply by" value={up ? fmtDate(up.deadline) : 'No open intake'} />
      {children}
    </section>
  );
}
