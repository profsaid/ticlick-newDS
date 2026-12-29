import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';
import { Popover } from '@/components/molecules/Popover';

/** The five states of the Placement column (prototype `plState`). */
export type PlacementState = 'Unassigned' | 'Selecting' | 'Waiting approval' | 'Approved' | 'Rejected';
/** Decision on one chosen placement. */
export type PlacementDecision = 'Pending' | 'Approved' | 'Rejected';

/** A placement on offer (prototype `PL_LIST`, sample data). */
export interface Placement {
  id?: string;
  /** Position, e.g. "Lifeguard". */
  pos: string;
  /** Host company. */
  host: string;
  city?: string;
  state?: string;
  country?: string;
  wage?: string;
  rent?: string;
  start?: string;
  end?: string;
  /** Decision (review popover rows). */
  st?: PlacementDecision;
}

/** The four sample placements of the prototype (`PL_LIST`). */
export const PLACEMENTS: Placement[] = [
  { id: 'PLC1', pos: 'Food & Beverage Associate', host: 'Cedar Point', city: 'Sandusky', state: 'Ohio', country: 'USA', wage: '$15.50 / hour', rent: '$120 / week', start: '01 Jun 2027', end: '30 Sep 2027' },
  { id: 'PLC2', pos: 'Lifeguard', host: 'Six Flags', city: 'Jackson', state: 'New Jersey', country: 'USA', wage: '$16 / hour', rent: '$110 / week', start: '05 Jun 2027', end: '25 Sep 2027' },
  { id: 'PLC3', pos: 'Housekeeping', host: 'Hyatt Resort', city: 'Orlando', state: 'Florida', country: 'USA', wage: '$14 / hour', rent: '$135 / week', start: '01 Jun 2027', end: '15 Sep 2027' },
  { id: 'PLC4', pos: 'Camp Counselor', host: 'Camp Pinewood', city: 'Lake Placid', state: 'New York', country: 'USA', wage: '$2,600 / season', rent: 'Included', start: '15 Jun 2027', end: '20 Aug 2027' },
];

/** Pill colours per state (prototype `PL_CLS2`). */
export const PLACEMENT_CLASS: Record<PlacementState, string> = {
  Unassigned: 'bg-grey-100 text-grey-700',
  Selecting: 'bg-blue-100 text-blue-700',
  'Waiting approval': 'bg-yellow-100 text-yellow-800',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-600',
};
const DECISION_CLASS: Record<PlacementDecision, string> = { Pending: 'bg-yellow-100 text-yellow-800', Approved: 'bg-green-100 text-green-700', Rejected: 'bg-red-100 text-red-600' };

const facts = (x: Placement): [string, string][] =>
  ([
    ['Location', [x.city, x.state, x.country].filter(Boolean).join(', ')],
    ['Wage', x.wage ?? ''],
    ['Rent', x.rent ?? ''],
    ['Dates', x.start && x.end ? `${x.start} – ${x.end}` : ''],
  ] as [string, string][]).filter((r) => r[1]);

/** The placement card (prototype `plCardHtml`): position, host company and its facts. */
export function PlacementCard({ placement }: { placement: Placement }) {
  return (
    <div data-v1="" style={{ display: 'contents' }}>
      <div className="text-sm font-semibold text-grey-1000">{placement.pos}</div>
      <div className="text-xs text-grey-600 mb-2">{placement.host}</div>
      <div className="flex flex-col gap-1">
        {facts(placement).map(([k, v]) => (
          <div key={k} className="flex items-start justify-between gap-3 text-xs"><span className="text-grey-600 shrink-0">{k}</span><span className="text-grey-1000 font-medium text-right">{v}</span></div>
        ))}
      </div>
    </div>
  );
}

export interface PlacementCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Placement state of the participant. */
  state: PlacementState;
  /** Selecting: placements offered · Rejected: placements rejected · Waiting approval: placements chosen. */
  count?: number;
  /** Approved: the placement; its host company is the text of the cell. */
  approved?: Placement;
  /** Approved: participant name, for the accessible name of the cell. */
  name?: string;
  /** Waiting approval: the review popover is open (`aria-expanded`). The popover is `PlacementReviewPopover`. */
  open?: boolean;
  /** Unassigned / Selecting / Rejected pressed: open the Assign placements drawer. */
  onPick?: () => void;
  /** Approved pressed: open the placement in the side profile. */
  onOpenProfile?: () => void;
}

const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
);

/**
 * Placement status cell (prototype `plCell`, 29 Dec): Unassigned / Selecting · n / Rejected · n are pills that open the Assign placements drawer,
 * Waiting approval opens the review popover, Approved shows the host company and opens the placement in the side profile.
 */
export function PlacementCell({ state, count = 3, approved, name = '', open = false, onPick, onOpenProfile, className, type = 'button', onClick, ...rest }: PlacementCellProps) {
  const cls = PLACEMENT_CLASS[state];
  const pill = (text: string, tip: string, press?: () => void, extra?: ButtonHTMLAttributes<HTMLButtonElement>) => (
    <Tooltip content={tip}>
      <button type={type} className={clsx('pill !h-7 gap-1', cls, 'pl-pill', className)} aria-haspopup="dialog" {...extra} {...rest} onClick={(e) => { onClick?.(e); if (press) { e.stopPropagation(); press(); } }}>{text}<Chevron /></button>
    </Tooltip>
  );
  let top;
  if (state === 'Unassigned') top = pill('Unassigned', 'Assign placements', onPick);
  else if (state === 'Selecting') top = pill(`Selecting · ${count}`, `${count} placement${count === 1 ? '' : 's'} offered — the participant is choosing · click to change`, onPick);
  else if (state === 'Rejected') top = pill(`Rejected · ${count}`, 'Assign new placements', onPick);
  else if (state === 'Approved') {
    const host = approved?.host ?? '';
    top = (
      <Tooltip content="Open the placement in the profile">
        <button type="button" className="inline-flex items-center gap-1.5 max-w-full min-w-0 rounded-md text-sm font-medium text-green-700 hover:underline focus-visible:ring-2 focus-visible:ring-primary-300" aria-label={`Approved · ${host} — open the placement in ${name}'s profile`} onClick={(e) => { e.stopPropagation(); onOpenProfile?.(); }}>
          <Icon name="v:tickCircle" size={16} color="#057A55" /><span className="truncate">{host || 'Approved'}</span>
        </button>
      </Tooltip>
    );
  } else top = pill('Waiting approval', `${count} placements chosen — review and approve one`, undefined, { 'aria-expanded': open });
  return <div data-v1="" className="pl-cell">{top}</div>;
}

export interface PlacementReviewPopoverProps {
  /** Participant name: "<name>'s chosen placements". */
  name: string;
  /** The chosen placements, each with its decision `st`. */
  items: Placement[];
  /** The participant's state; Approve / Reject show only while `Waiting approval`. */
  state?: PlacementState;
  /** Approve the placement at this index. */
  onApprove?: (index: number) => void;
  /** Reject the placement at this index. */
  onReject?: (index: number) => void;
  onClose?: () => void;
  anchor?: HTMLElement | null;
}

/** Review popover of "Waiting approval" (prototype `plPop`): the chosen placements with their status; Approve / Reject on the pending ones. */
export function PlacementReviewPopover({ name, items, state = 'Waiting approval', onApprove, onReject, onClose, anchor }: PlacementReviewPopoverProps) {
  return (
    <Popover data-v1="" width={440} className="p-0 overflow-hidden" aria-label={`${name}'s chosen placements`} anchor={anchor} onClose={onClose}>
      <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-3 border-b border-primary-100">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-grey-1000 truncate">{name}&apos;s chosen placements</div>
          <div className="text-xs text-grey-600 mt-0.5">Approve one placement, or reject the ones that don’t fit.</div>
        </div>
        <button className="iconbtn !w-7 !h-7 !rounded-lg shrink-0" aria-label="Close" onClick={onClose}><Icon name="p:x" size={14} /></button>
      </div>
      <div className="flex flex-col">
        {items.map((x, j) => (
          <div key={j} className={clsx('pl-row', x.st === 'Rejected' && 'is-rej')}>
            <span className="pl-n">{j + 1}</span>
            <div className="min-w-0 flex-1">
              <Tooltip content={x.pos}><div className="text-sm font-medium text-grey-1000 truncate">{x.pos}</div></Tooltip>
              <div className="text-xs text-grey-600 truncate">{x.host} · {[x.city, x.state].filter(Boolean).join(', ')}</div>
              <div className="text-xs text-grey-600 mt-0.5 flex flex-wrap gap-x-2">
                {[x.wage, x.rent && `Rent ${x.rent}`, x.start && `${x.start} – ${x.end}`].filter(Boolean).flatMap((t, i) => (
                  i > 0 ? [<span key={`d${i}`} aria-hidden="true">·</span>, <span key={i}>{t}</span>] : [<span key={i}>{t}</span>]
                ))}
              </div>
            </div>
            {x.st === 'Pending' && state === 'Waiting approval' ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <button className="h-8 px-3 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 text-xs font-medium" aria-label={`Reject ${x.host}`} onClick={() => onReject?.(j)}>Reject</button>
                <button className="h-8 px-3 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 text-xs font-medium" aria-label={`Approve ${x.host}`} onClick={() => onApprove?.(j)}>Approve</button>
              </div>
            ) : (
              <span className={clsx('pill !h-6 shrink-0', DECISION_CLASS[x.st ?? 'Pending'])}>{x.st}</span>
            )}
          </div>
        ))}
      </div>
    </Popover>
  );
}
