import { Icon } from '@/components/atoms/Icon';

export interface SchoolCellProps {
  /** School name. */
  school: string;
  /** City under the name, with a pin. */
  city: string;
}

/** Initials of a school: the capital words without "The" / "University of", three at most (`schC`). */
export const schoolInitials = (school: string): string =>
  school.replace(/^(The |University of )/, '').split(/\s+/).filter((x) => /^[A-ZÀ-Ý]/.test(x)).map((x) => x[0]).slice(0, 3).join('');

/** School column cell (prototype `schC`): initials tile, school name, city with a pin. */
export function SchoolCell({ school, city }: SchoolCellProps) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="w-8 h-8 rounded-lg bg-primary-50 border border-primary-100 text-primary-1000 text-[10px] font-bold inline-flex items-center justify-center shrink-0">{schoolInitials(school)}</span>
      <div className="leading-tight min-w-0">
        <span className="cell text-grey-900">{school}</span>
        <span className="sub2"><Icon name="v:pin" size={12} /><span className="cell">{city}</span></span>
      </div>
    </div>
  );
}
