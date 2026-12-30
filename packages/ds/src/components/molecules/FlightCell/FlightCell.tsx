import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { DateTimeText } from '@/components/molecules/DateTimeText';
import { PenIcon, fcFmtDate } from '@/components/molecules/EditableField';
import { Popover } from '@/components/molecules/Popover';
import { t12 } from '@/components/molecules/ScreeningInterviewCard';

/** Which of the two flights of a Cultural Exchange participant. */
export type FlightKind = 'arr' | 'ret';

/** One flight (prototype `flOf(r)[w]`). */
export interface Flight {
  /** Flight number, e.g. "TK 1234". */
  no?: string;
  /** Airport, e.g. "Istanbul Airport (IST)". */
  air?: string;
  /** Date, `YYYY-MM-DD`. A flight without a date does not exist. */
  date?: string;
  /** Time, `HH:mm` (24 h). */
  time?: string;
}

/** Labels of the two flights (prototype `FL_DEF`): column name, drawer card title and note, field labels. */
export const FLIGHT_DEF: Record<FlightKind, { label: string; title: string; sub: string; air: string; date: string; time: string }> = {
  arr: { label: 'Destination flight', title: 'Destination flight', sub: 'Flight that lands you at your destination', air: 'Arrival Airport', date: 'Arrival Date', time: 'Arrival Time' },
  ret: { label: 'Return flight', title: 'Return flight', sub: 'The flight that lands you back home', air: 'Return Airport', date: 'Return Date', time: 'Return Time' },
};

/** The rows of the flight card (prototype `flFacts`): Flight Number, airport, date, time — the empty ones left out. */
export const flightFacts = (f: Flight, kind: FlightKind): [string, string][] => {
  const D = FLIGHT_DEF[kind];
  return ([['Flight Number', f.no ?? ''], [D.air, f.air ?? ''], [D.date, f.date ? fcFmtDate(f.date) : ''], [D.time, f.time ? t12(f.time) : '']] as [string, string][]).filter((x) => x[1]);
};

/** The content of the hover card (prototype `flCardHtml`): the flight's name over its facts. */
export function FlightCard({ flight, kind }: { flight: Flight; kind: FlightKind }) {
  return (
    <div data-v1="" style={{ display: 'contents' }}>
      <div className="text-sm font-semibold text-grey-1000 mb-2">{FLIGHT_DEF[kind].label}</div>
      <div className="flex flex-col gap-1">
        {flightFacts(flight, kind).map(([k, v]) => (
          <div key={k} className="flex items-start justify-between gap-3 text-xs"><span className="text-grey-600 shrink-0">{k}</span><span className="text-grey-1000 font-medium text-right">{v}</span></div>
        ))}
      </div>
    </div>
  );
}

export interface FlightCellProps {
  /** Arrival or return flight. Sets the aria-label ("Edit Destination flight"). */
  kind: FlightKind;
  /** The flight. Without a date the cell is empty: "—" and "+ Add" on hover. */
  flight?: Flight;
  /** Row id, written to `data-id` as the prototype does. */
  rowId?: string;
  /** Show the hover card (stories; normally on hover and focus). */
  showCard?: boolean;
  /** Click, Enter or Space: open the flight drawer. */
  onEdit?: (kind: FlightKind) => void;
  className?: string;
}

/**
 * Destination flight / Return flight column cell (prototype `flCell`, 7 Dec): the date with its time ("28 Nov 2026 · 3:30 PM") and a pen on hover; empty = "—" and "+ Add".
 * Hover or focus on a filled cell shows the flight card (Flight Number, airport, date, time); click opens `FlightDrawer`.
 */
export function FlightCell({ kind, flight, rowId, showCard = false, onEdit, className }: FlightCellProps) {
  const D = FLIGHT_DEF[kind];
  const [hover, setHover] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const filled = !!flight?.date;
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onEdit?.(kind); }
  };
  return (
    <div
      data-v1=""
      className={clsx('fc fc-date', className)}
      data-act="flEdit"
      data-id={rowId}
      data-w={kind}
      tabIndex={0}
      role="button"
      aria-haspopup="dialog"
      aria-label={`${filled ? 'Edit' : 'Add'} ${D.label}`}
      onClick={() => onEdit?.(kind)}
      onKeyDown={onKey}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      {filled ? (
        <>
          <span ref={setAnchor} className="fc-v" data-flcard={rowId} data-w={kind} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            <DateTimeText date={flight.date} time={flight.time} />
          </span>
          <span className="fc-aff"><PenIcon /></span>
          {anchor && (hover || showCard) ? (
            <Popover data-v1="" anchor={anchor} width={280} className="pl-hover p-3" role="tooltip"><FlightCard flight={flight} kind={kind} /></Popover>
          ) : null}
        </>
      ) : (
        <>
          <span className="fc-empty">—</span><span className="fc-add">+ Add</span><span className="fc-aff"><PenIcon /></span>
        </>
      )}
    </div>
  );
}
