import { EditableField } from '@/components/molecules/EditableField';
import { t12 } from '@/components/molecules/ScreeningInterviewCard';
import type { FieldCellProps } from './fieldCellProps';

export interface ScreeningInterviewCellProps extends FieldCellProps {
  /** Date of the interview, `YYYY-MM-DD`. Empty shows "—" and "+ Add" on hover. */
  value?: string;
  /** Time `HH:mm` (24 h); shown after the date in 12-hour form ("· 11:30 AM"). */
  time?: string;
}

/** Screening Interviews column (prototype `fc(r,'screen')`): the date and, when an appointment exists, its time in 12-hour form. Click opens the Schedule Appointment dialog. */
export function ScreeningInterviewCell({ value, time, ...rest }: ScreeningInterviewCellProps) {
  return (
    <EditableField
      type="date"
      label="Screening Interviews"
      value={value}
      after={time ? <span className="text-grey-500 font-normal whitespace-nowrap">&nbsp;·&nbsp;{t12(time)}</span> : undefined}
      {...rest}
    />
  );
}
