import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';

export interface ActivityLogRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Who did it (avatar and bold name). */
  actor: string;
  /** What they did, after the name: text with optional `<b className="font-medium">` parts. */
  action: ReactNode;
  /** Time at the right edge, e.g. "20 Nov · 2:11 PM". */
  time: string;
}

/** One activity-log line (prototype `actLogs`): avatar, "<b>Name</b> did …", time on the right. */
export function ActivityLogRow({ actor, action, time, className, ...rest }: ActivityLogRowProps) {
  return (
    <div className={clsx('card !rounded-xl p-4 text-sm text-grey-900 flex items-center gap-2', className)} {...rest}>
      <Avatar name={actor} size={24} />
      <b className="font-medium">{actor}</b> {action}
      <span className="ml-auto text-grey-500 text-xs">{time}</span>
    </div>
  );
}

export interface ActivityLogGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Period heading: Today, Earlier this week, Earlier this month, Older. */
  title: string;
  /** Rows of this period. Leave empty for an empty period (nothing under the heading), or pass `empty`. */
  children?: ReactNode;
  /** Shows the "No activity for this <kind> yet." card. Pass the record kind ("lead", "participant"). */
  empty?: string;
}

/** Period block of the activity log: heading and its rows (prototype `actLogs`). */
export function ActivityLogGroup({ title, children, empty, className, ...rest }: ActivityLogGroupProps) {
  return (
    <div className={clsx('mb-4', className)} {...rest}>
      <div className="text-sm font-semibold text-grey-700 mb-2">{title}</div>
      {empty ? <div className="card !rounded-xl p-4 text-sm text-grey-600">No activity for this {empty} yet.</div> : children}
    </div>
  );
}
