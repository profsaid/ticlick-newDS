import { Icon } from '@/components/atoms/Icon';

export interface FlightInfoTabProps {
  title?: string;
  description?: string;
  onAdd?: () => void;
}

/** Flights info tab (v1.1.0: the heading reads "Flights info"). The prototype draws only the empty state: airplane tile on a grey disc and "Add Flight Info". */
export function FlightInfoTab({ title = 'Flight Info Not Added Yet', description = 'Add your flight details so your program coordinator can track your travel plans and arrival schedule.', onAdd }: FlightInfoTabProps) {
  return (
    <>
      <h2 className="text-base font-medium text-grey-900">Flights info</h2>
      <div className="py-16 flex flex-col items-center text-center">
        <div className="relative w-[140px] h-[140px] rounded-full flex items-center justify-center" style={{ background: 'var(--c-primary-100)' }}>
          <span className="w-14 h-14 rounded-xl bg-grey-400 flex items-center justify-center"><Icon name="v:airplane" size={30} color="var(--c-white)" /></span>
          <span className="absolute -top-1 right-2 text-grey-300">✦</span>
          <span className="absolute bottom-6 -left-1 text-grey-300 text-xs">✦</span>
        </div>
        <div className="text-base font-semibold text-grey-1000 mt-4">{title}</div>
        <div className="text-sm text-grey-700 max-w-[340px] mt-1">{description}</div>
        <button type="button" className="btn btn-p h-10 px-4 mt-3" onClick={onAdd}>Add Flight Info</button>
      </div>
    </>
  );
}
