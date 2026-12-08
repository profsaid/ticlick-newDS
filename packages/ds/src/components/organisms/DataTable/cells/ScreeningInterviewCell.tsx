import { EditableField } from '@/components/molecules/EditableField';
import { DateTimeText } from '@/components/molecules/DateTimeText';
import type { FieldCellProps } from './fieldCellProps';

export interface ScreeningInterviewCellProps extends FieldCellProps {
  /** Date of the interview, `YYYY-MM-DD`. Empty shows "—" and "+ Add" on hover. */
  value?: string;
  /** Time `HH:mm` (24 h); shown after the date in 12-hour form ("· 11:30 AM"). */
  time?: string;
}

/** Screening Interviews column (prototype `fc(r,'screen')`): the date and, when an appointment exists, its time in 12-hour form (`DateTimeText`: date in grey-1000, " · time" in grey). Click opens the Schedule Appointment dialog. */
export function ScreeningInterviewCell({ value, time, ...rest }: ScreeningInterviewCellProps) {
  return (
    <EditableField
      type="date"
      label="Screening Interviews"
      value={value}
      render={time ? (v) => <DateTimeText date={v} time={time} /> : undefined}
      {...rest}
    />
  );
}
