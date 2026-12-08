import { Icon } from '@/components/atoms/Icon';
import { ActivityLogGroup, ActivityLogRow } from '@/components/molecules/ActivityLogRow';

export interface ActivityLogEntry { actor: string; action: string; time: string }
export interface ActivityLogPeriod {
  /** Today, Earlier this week, Earlier this month, Older. */
  title: string;
  entries: ActivityLogEntry[];
  /** Draw the "No activity for this … yet." card (the empty Today group). */
  empty?: boolean;
}
export interface ActivityLogsTabProps {
  /** Record kind in the empty text: "No activity for this application yet." */
  kind?: string;
  periods: ActivityLogPeriod[];
  onSelectDate?: () => void;
}

/** Activity Logs tab (`actLogs`): title, Select date and a block per period. */
export function ActivityLogsTab({ kind = 'application', periods, onSelectDate }: ActivityLogsTabProps) {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-medium text-grey-1000">Activity Logs</h2>
        <button type="button" className="btn btn-w h-10 px-4" onClick={onSelectDate}><Icon name="v:calendar" size={18} />Select date</button>
      </div>
      {periods.map((p) => (
        <ActivityLogGroup key={p.title} title={p.title} empty={p.empty ? kind : undefined}>
          {p.entries.map((e, i) => <ActivityLogRow key={i} actor={e.actor} action={<>{e.action}</>} time={e.time} />)}
        </ActivityLogGroup>
      ))}
    </>
  );
}
