import { fcFmtDate } from '@/components/molecules/EditableField';
import { t12 } from '@/components/molecules/ScreeningInterviewCard';

export interface DateTimeTextProps {
  /** Date, `YYYY-MM-DD`. Empty renders nothing. */
  date?: string;
  /** Time, `HH:mm` (24 h). Shown after the date in 12-hour form. Empty = the date alone. */
  time?: string;
}

/** The grey " · 3:30 PM" that follows a date (prototype `dtTime(t)`). Nothing when there is no time. */
export function DateTimeSuffix({ time }: { time?: string }) {
  if (!time) return null;
  return <span className="dt-time text-grey-500 font-normal whitespace-nowrap">&nbsp;·&nbsp;{t12(time)}</span>;
}

/**
 * Date + time look of the table cells (prototype `dtView(d, t)`, 7 Dec): "28 Nov 2026 · 3:30 PM" — the date in the cell colour (medium, grey-1000), " · time" in grey after it.
 * Used by the Screening Interviews cell and the Arrival / Return Flight cells.
 */
export function DateTimeText({ date, time }: DateTimeTextProps) {
  if (!date) return null;
  return (
    <>
      <span className="font-medium text-grey-1000">{fcFmtDate(date)}</span>
      <DateTimeSuffix time={time} />
    </>
  );
}
