import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';

export interface EnrollCellProps {
  /** The lead is already enrolled in a program: the tooltip says "Enroll in another program". */
  enrolled?: boolean;
  /** Pressed: open the Enroll menu. */
  onEnroll?: () => void;
}

/** Enroll column cell (prototype `enr` column): an icon button; hover shows "Enroll" or "Enroll in another program". */
export function EnrollCell({ enrolled = false, onEnroll }: EnrollCellProps) {
  return (
    <Tooltip content={enrolled ? 'Enroll in another program' : 'Enroll'}>
      <button className="tip p-1 rounded hover:bg-primary-100" aria-label="Enroll" onClick={onEnroll}><Icon name="v:enroll" size={20} color="var(--c-grey-700)" /></button>
    </Tooltip>
  );
}
