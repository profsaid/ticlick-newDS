import { Button } from '@/components/atoms/Button';
import { SaIcon } from '../_shared/SaIcon';
import { COUNTRIES, type School } from '../_shared/saData';
import { commissionText } from '../_shared/commission';
import '../_shared/sa-base.css';
import './AgencyCard.css';

/** Agreement fields the card shows. */
export interface AgencyAgreement {
  type: string;
  aggregator?: string;
  status: string;
  /** `Percentage`, `Fixed Amount` or `None`. */
  comm: string;
  rate: string;
  /** Commission of each year; `rate` is Year 1. */
  yrs?: string[];
  calc?: string;
}

export interface AgencyCardProps {
  /** The school's agreement; without one the card says "No agreement recorded yet." */
  agreement?: AgencyAgreement | null;
  /** School (its country gives the currency of a fixed commission). */
  school: Pick<School, 'country'>;
  /** Visibility wording ("CRM, App") or `undefined` when the school is not in the catalog. */
  visibility?: string;
  /** Called by "Add agreement". */
  onAddAgreement?: () => void;
}

/** Dashed "Agency Only" card with the agreement summary; hidden from students, sub-agents, proposals and PDFs (`AgencyCard`). */
export function AgencyCard({ agreement: a, school, visibility, onAddAgreement }: AgencyCardProps) {
  const rows = a ? [
    ['Agreement Type', a.type + (a.aggregator ? ' · ' + a.aggregator : '')],
    ['Status', a.status],
    ['Commission', commissionText(a, COUNTRIES[school.country].currency)],
    ['Visibility', visibility ?? 'Not in catalog'],
  ] : [];
  return (
    <section className="sa-root card2 col g12 dashed agency">
      <div className="col">
        <span className="row g4 h18"><SaIcon name="linear/lock" size={20} color="var(--c-grey-1000)" />Agency Only</span>
        <span className="t16 mut">Hidden for sub-agents, students, parents, proposals and PDFs.</span>
      </div>
      {a ? rows.map((x) => (
        <div key={x[0]} className="col kv"><span className="k">{x[0]}</span><span className="v">{x[1]}</span></div>
      )) : (
        <>
          <span className="mut">No agreement recorded yet.</span>
          <Button variant="grey" size="40" onClick={onAddAgreement}>Add agreement</Button>
        </>
      )}
    </section>
  );
}
