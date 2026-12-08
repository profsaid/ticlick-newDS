import { SaIcon } from '../_shared/SaIcon';
import '../_shared/sa-base.css';
import './KeyFact.css';

export interface KeyFactProps {
  /** Icon name of the Study Abroad icon table, e.g. `linear/buildings`. */
  icon: string;
  /** Small caption. */
  label: string;
  /** Value under the caption. */
  value: string | number;
}

/** Icon + caption + value row of the "Key Facts" cards (`Fact`). */
export function KeyFact({ icon, label, value }: KeyFactProps) {
  return (
    <div className="sa-root fact">
      <span className="ico40"><SaIcon name={icon} size={24} /></span>
      <span className="col minw0">
        <span className="k">{label}</span>
        <span className="v">{value}</span>
      </span>
    </div>
  );
}
