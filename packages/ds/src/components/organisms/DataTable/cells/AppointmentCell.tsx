import { Tooltip } from '@/components/atoms/Tooltip';

/** Appointment state: pending (orange), confirmed (green), declined (red), none = no show (grey). */
export type AppointmentState = 'pending' | 'confirmed' | 'declined' | 'none';

const COLOR: Record<AppointmentState, string> = { pending: 'var(--c-yellow-600)', confirmed: 'var(--c-green-500)', declined: 'var(--c-red-600)', none: 'var(--c-grey-500)' };
/** Tooltip wording per state. */
export const APPOINTMENT_TIP: Record<AppointmentState, string> = { pending: 'Pending Schedule', confirmed: 'Confirmed Schedule', declined: 'Declined Schedule', none: 'No Show' };

export interface AppointmentCellProps {
  /** Date as shown, e.g. `16 June 2026`. */
  date: string;
  /** State; sets the text colour. */
  state: AppointmentState;
  /** Show the state in a tooltip (the Appointments column does; "Next appointment" does not). Default true. */
  tip?: boolean;
}

/** Appointments column cell (prototype `appt` columns): the date in the colour of its state; hover says Pending / Confirmed / Declined Schedule or No Show. */
export function AppointmentCell({ date, state, tip = true }: AppointmentCellProps) {
  const span = <span style={{ color: COLOR[state] }}>{date}</span>;
  return tip ? <Tooltip content={APPOINTMENT_TIP[state]}><span className="tip" style={{ color: COLOR[state] }}>{date}</span></Tooltip> : span;
}
