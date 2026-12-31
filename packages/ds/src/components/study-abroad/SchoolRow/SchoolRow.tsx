import type { MouseEventHandler, ReactNode } from 'react';
import { clsx } from 'clsx';
import { SaCheckbox as Checkbox } from '../_shared/SaCheckbox';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import type { School } from '../_shared/saData';
import '../_shared/sa-base.css';
import './SchoolRow.css';

export interface SchoolRowProps {
  /** School shown. */
  school: Pick<School, 'id' | 'name' | 'short' | 'logo' | 'city' | 'recognised'>;
  /** Number of programs the school has in the catalogue ("12 Programs"). */
  programCount: number;
  /** Checked state; the checkbox is drawn only when `onToggle` is given. */
  checked?: boolean;
  /** Called when the checkbox changes. */
  onToggle?: () => void;
  /** Content on the right of the row (a visibility select, a status …). */
  right?: ReactNode;
  /** Selected row (purple border). */
  active?: boolean;
  /** Makes the whole row a button. */
  onClick?: MouseEventHandler<HTMLDivElement>;
}

/** School line with logo, city, program count and "Recognised in Egypt" (`SchoolRow`). */
export function SchoolRow({ school, programCount, checked, onToggle, right, active, onClick }: SchoolRowProps) {
  return (
    <div className="sa-root row g8 srow">
      {onToggle && <Checkbox checked={!!checked} onChange={onToggle} aria-label={'Select ' + school.name} />}
      <div className={clsx('cc', active && 'on')} onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}>
        <span className="lgbox"><SaLogo school={school} size={30} /></span>
        <span className="col f1">
          <span className="nm ell">{school.name}</span>
          <span className="meta">
            <span className="row g4"><SaIcon name="linear/location" size={16} color="var(--c-grey-600)" />{school.city}</span>
            <span className="dotsep" />
            {programCount} Programs
            {school.recognised && (<><span className="dotsep" /><span className="txt-ok">✓ Recognised in Egypt</span></>)}
          </span>
        </span>
        {right}
      </div>
    </div>
  );
}
