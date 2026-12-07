import type { ComponentProps } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { AppointmentCard } from '@/components/molecules/AppointmentCard';
import { PillTabs } from '@/components/molecules/PillTabs';

/** One appointment: the props of `AppointmentCard` plus an id. */
export type AppointmentItem = ComponentProps<typeof AppointmentCard> & { id: string };
export interface AppointmentsTabProps {
  /** Heading (`Appointments`). */
  title?: string;
  /** Appointments of the shown pill (Upcoming or Past). */
  items: AppointmentItem[];
  /** Total in the heading: `Appointments (6)`. */
  total: number;
  /** Count of the Upcoming and Past pills. */
  upcomingCount: number;
  pastCount: number;
  /** Selected pill. */
  tab: 'Upcoming' | 'Past';
  onTabChange?: (tab: 'Upcoming' | 'Past') => void;
  onAdd?: () => void;
  onDateRange?: () => void;
}

/** Appointments tab (`apptTab`): title with count, Add Appointment, Upcoming / Past pills with the date-range pill, a list of `AppointmentCard`s or the "No … meeting found!" card. */
export function AppointmentsTab({ title = 'Appointments', items, total, upcomingCount, pastCount, tab, onTabChange, onAdd, onDateRange }: AppointmentsTabProps) {
  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-medium text-grey-1000">{title} ({total})</h2>
        <button type="button" className="btn btn-g !bg-grey-100 !text-secondary-1100 h-11 px-4" onClick={onAdd}>Add Appointment</button>
      </div>
      <div className="flex gap-2 mt-4">
        <PillTabs tabs={[{ label: `Upcoming (${upcomingCount})`, value: 'Upcoming' }, { label: `Past (${pastCount})`, value: 'Past' }]} value={tab} onChange={(v) => onTabChange?.(v as 'Upcoming' | 'Past')} />
        <button type="button" className="h-9 px-4 rounded-full text-sm bg-white border border-primary-200 text-primary-1000 inline-flex items-center gap-1.5 hover:bg-primary-50" onClick={onDateRange}>Data Range <Icon name="v:chevD" size={14} /></button>
      </div>
      <div className="flex flex-col gap-4 mt-4">
        {items.length ? items.map(({ id, ...a }) => <AppointmentCard key={id} {...a} />) : (
          <div className="card py-14 flex flex-col items-center gap-2 text-center">
            <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><Icon name="v:calendar" size={24} color="var(--c-primary-1000)" /></div>
            <div className="font-semibold text-grey-1000">No {tab.toLowerCase()} meeting found!</div>
          </div>
        )}
      </div>
    </>
  );
}
