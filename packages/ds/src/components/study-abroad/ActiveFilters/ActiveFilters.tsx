import { SaIcon } from '../_shared/SaIcon';
import '../_shared/sa-base.css';
import '../_shared/sa-app.css';

export interface ActiveFilter {
  /** Text of the chip, e.g. "Intake: Sep 2027". */
  label: string;
  /** Removes this filter. */
  clear: () => void;
}

export interface ActiveFiltersProps {
  filters: ActiveFilter[];
  /** Called by "Clear Selection" (all filters). */
  onClearAll?: () => void;
}

/** Row of removable chips under the results heading: "Active filters: Intake: Sep 2027 ×  Clear Selection" (`actv` of `ScreenFinder`). */
export function ActiveFilters({ filters, onClearAll }: ActiveFiltersProps) {
  if (!filters.length) return null;
  return (
    <div className="sa-root actv">
      <span className="mut t14">Active filters:</span>
      {filters.map((c, i) => (
        <span key={i} className="fchip">{c.label}<button type="button" aria-label={'Remove ' + c.label} onClick={c.clear}><SaIcon name="outline/close-circle" size={16} /></button></span>
      ))}
      <button type="button" className="link" onClick={onClearAll}>Clear Selection</button>
    </div>
  );
}
