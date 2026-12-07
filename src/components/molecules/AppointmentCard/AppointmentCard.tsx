import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';

export type AppointmentStatus = 'Pending Schedule' | 'Confirmed Schedule' | 'Done' | 'Declined Schedule' | 'No Show';
export type AppointmentAction = 'Join Meeting' | 'Go Location' | 'Meeting Notes' | 'Reschedule';

const STATUS_CLS: Record<AppointmentStatus, string> = {
  'Pending Schedule': 'bg-secondary-100 text-secondary-1100',
  'Confirmed Schedule': 'bg-green-100 text-green-500',
  Done: 'bg-green-100 text-green-500',
  'Declined Schedule': 'bg-red-100 text-red-600',
  'No Show': 'bg-grey-100 text-grey-600',
};

const ACTION: Record<AppointmentAction, { variant: 'orange' | 'grey'; icon?: string }> = {
  'Join Meeting': { variant: 'orange' },
  'Go Location': { variant: 'orange' },
  'Meeting Notes': { variant: 'grey' },
  Reschedule: { variant: 'orange', icon: 'v:calendar' },
};

export interface AppointmentCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Day of month in the date tile ("26"). */
  day: string;
  /** Month in the date tile ("Nov"). */
  month: string;
  /** Person the appointment is with: avatar, bold name, e-mail. */
  who?: { name: string; email: string };
  /** Role of that person (brief icon). Optional. */
  role?: string;
  /** Company (building icon). Optional. */
  company?: string;
  /** Appointment title. Default "Visa Appointment". */
  title?: string;
  /** Time line. Default "11:30 Am, Time Zone (Cairo)". */
  time?: string;
  /** `meet` = online (video icon), anything else = place (pin icon). */
  location?: 'meet' | 'place';
  /** Link or address text. */
  locationText: string;
  /** Status pill. */
  status: AppointmentStatus;
  /** Main button: Upcoming → Join Meeting / Go Location (orange); Past → Meeting Notes (grey) or Reschedule. */
  action: AppointmentAction;
  /** Main button pressed. */
  onAction?: () => void;
  /** Reminder button (mail) pressed; shown for No Show, Pending and Confirmed. */
  onReminder?: () => void;
  /** ⋮ pressed. */
  onMore?: () => void;
}

/** Appointment card (prototype `apptCard`): date tile, who / title / time / place, status pill, main action, reminder, ⋮. */
export function AppointmentCard({
  day, month, who = { name: 'Saeed Gamal', email: 'Saeed@Microsoft.com' }, role, company, title = 'Visa Appointment', time = '11:30 Am, Time Zone (Cairo)',
  location = 'meet', locationText, status, action, onAction, onReminder, onMore, className, ...rest
}: AppointmentCardProps) {
  const act = ACTION[action];
  const grey = 'var(--c-grey-700)';
  return (
    <div className={clsx('card !rounded-xl p-3 flex items-center gap-4 fade-in', className)} {...rest}>
      <div className="w-20 h-20 rounded-xl bg-grey-50 flex flex-col items-center justify-center text-grey-800 shrink-0">
        <div className="text-xl font-medium">{day}</div>
        <div className="text-base">{month}</div>
      </div>
      <div className="flex-1 min-w-0 leading-snug">
        <div className="flex items-center gap-2 text-[13px] text-grey-800">
          <Avatar name={who.name} size={24} />
          <span className="font-medium text-grey-900">{who.name}</span>
          {role && <><span className="flex items-center gap-1"><Icon name="v:brief" size={14} color={grey} />{role}</span><span>•</span></>}
          <span className="flex items-center gap-1"><Icon name="v:mail" size={14} color={grey} />{who.email}</span>
          {company && <><span>•</span><span className="flex items-center gap-1"><Icon name="v:building" size={14} color={grey} />{company}</span></>}
        </div>
        <div className="text-lg font-medium text-grey-1000 mt-0.5 truncate">{title}</div>
        <div className="flex items-center gap-6 text-[15px] text-grey-800 mt-0.5">
          <span className="flex items-center gap-1.5"><Icon name="v:clock" size={18} color={grey} />{time}</span>
          <span className="flex items-center gap-1.5"><Icon name={location === 'meet' ? 'v:video' : 'v:pin'} size={18} color={grey} />{locationText}</span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-3 self-stretch justify-between py-0.5">
        <span className={clsx('pill !h-7 !text-[11px]', STATUS_CLS[status])}>{status}{status === 'Declined Schedule' && <Icon name="v:info" size={14} color="var(--c-red-600)" />}</span>
        <div className="flex items-center gap-2">
          <Button variant={act.variant} size="40" iconLeft={act.icon} iconSize={18} onClick={onAction}>{action}</Button>
          {(status === 'No Show' || status === 'Pending Schedule' || status === 'Confirmed Schedule') && (
            <button type="button" className="w-10 h-10 rounded-xl bg-primary-100 hover:bg-primary-200 transition flex items-center justify-center" aria-label="Send reminder" data-tip="Send reminder" onClick={onReminder}>
              <Icon name="v:mail" size={18} color="var(--c-primary-1000)" />
            </button>
          )}
          <button type="button" className="w-10 h-10 rounded-xl border border-primary-200 flex items-center justify-center hover:bg-primary-50" aria-haspopup="menu" aria-expanded={false} aria-label="More" onClick={onMore}>
            <Icon name="v:kebab" size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
