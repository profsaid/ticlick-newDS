import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** Note follow-up state to colours (prototype `FU_CLS`). */
export const FOLLOW_UP_NOTE_CLASSES = {
  Overdue: 'bg-red-100 text-red-600',
  Today: 'bg-yellow-100 text-yellow-800',
  Upcoming: 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
} as const;

/** Follow-ups table value to colours (prototype `FU_CHIP`). */
export const FOLLOW_UP_VALUE_CLASSES = {
  Overdue: 'bg-red-100 text-red-600',
  'Due today': 'bg-secondary-100 text-secondary-1100',
  Upcoming: 'bg-blue-100 text-blue-700',
  Resolved: 'bg-green-100 text-green-700',
} as const;

export type FollowUpNoteState = keyof typeof FOLLOW_UP_NOTE_CLASSES;
export type FollowUpValue = keyof typeof FOLLOW_UP_VALUE_CLASSES;

/** "Wed, 25 Nov": weekday, two-digit day, short month (prototype `fuFmt`). Input is an ISO date `YYYY-MM-DD`. */
export const formatFollowUpDate = (iso: string): string => new Date(`${iso}T00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });

const ChannelIcon = ({ channel }: { channel?: string }) =>
  channel === 'WhatsApp' ? (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z" /></svg>
  ) : channel === 'Call' ? (
    <Icon name="vx:call" size={12} />
  ) : (
    <Icon name="vx:sms" size={12} />
  );

export interface FollowUpChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** `note` = date and channel chip on a note (`fuChip`) · `status` = the state word in the Follow-ups table (`fuChip2`). */
  variant?: 'note' | 'status';
  /** Note chip: ISO date of the follow-up. */
  date?: string;
  /** Note chip: channel (WhatsApp, Call, Email). */
  channel?: string;
  /** Note chip: state; sets the colour. Default Upcoming. */
  state?: FollowUpNoteState;
  /** Status chip: the state word. Empty renders the grey em dash. */
  value?: FollowUpValue | '';
}

/** Follow-up pill: Overdue / Due today / Upcoming / Resolved (prototype `fuChip`, `fuChip2`). */
export function FollowUpChip({ variant = 'note', date, channel, state = 'Upcoming', value, className, ...rest }: FollowUpChipProps) {
  if (variant === 'status') {
    if (!value) return <span className="text-grey-500">—</span>;
    return <span className={clsx('pill !h-7', FOLLOW_UP_VALUE_CLASSES[value], className)} {...rest}>{value}</span>;
  }
  return (
    <span className={clsx('pill !h-6 !px-2 !text-[11px] gap-1', FOLLOW_UP_NOTE_CLASSES[state], className)} {...rest}>
      <ChannelIcon channel={channel} />
      {date ? formatFollowUpDate(date) : ''}{channel ? ` · ${channel}` : ''}
    </span>
  );
}
