import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tabs } from '@/components/molecules/Tabs';
import type { TabItem } from '@/components/molecules/Tabs';
import type { HTMLAttributes } from 'react';

/** The view of the CE Tracker: Active (one of the stage tabs) or one of the three status tabs (prototype `pstCur()`). */
export type TrackerView = 'Active' | 'Completed' | 'Exited' | 'Archived';

/** A stage tab: its name and the number of Active participants in it. */
export interface TrackerStage { stage: string; count?: number }

export interface TrackerStatusTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Stage tabs in order (prototype `EX_STG`: Profile · Ticket · Interview · Visa · Travel), each with its count of Active participants. */
  stages: TrackerStage[];
  /** The chosen stage. It is drawn selected only while the view is `Active`. */
  stage?: string;
  /** The view: `Active` = a stage tab is selected · `Completed` / `Exited` / `Archived` = that tab is selected (solid fill) and no stage tab is. Default `Active`. */
  view?: TrackerView;
  /** Counts on the three status tabs (participants of this program with that status, archived ones only in Archived). A missing count shows none. */
  counts?: Partial<Record<'Completed' | 'Exited' | 'Archived', number>>;
  /** Withdrawal requests waiting in this program (9 Dec): a red count on the Exited tab. 0 or missing shows none. */
  pending?: number;
  /** A stage tab pressed (prototype `paxTab`: the view goes back to Active). */
  onStageChange?: (stage: string) => void;
  /** Completed / Exited / Archived pressed (prototype `pstView`). */
  onViewChange?: (view: Exclude<TrackerView, 'Active'>) => void;
}

const CHIPS: Array<{ view: Exclude<TrackerView, 'Active'>; tone: 'is-g' | 'is-r' | 'is-n'; icon: string }> = [
  { view: 'Completed', tone: 'is-g', icon: 'vx:tick-circle' },
  { view: 'Exited', tone: 'is-r', icon: 'vx:logout' },
  { view: 'Archived', tone: 'is-n', icon: 'vx:archive-box' },
];

/**
 * CE Tracker tab row (prototype `paxPage` `.tabrow` + `pstTabs`, v1.1.0): the stage tabs (Active participants), a divider, then Completed (green) · Exited (red) · Archived (grey) with counts.
 * The three status tabs have a border and an icon, a hover tint, and a solid colour fill when selected. Built on the `Tabs` molecule: the chips are its trailing children.
 */
export function TrackerStatusTabs({ stages, stage, view = 'Active', counts = {}, pending = 0, onStageChange, onViewChange, className, ...rest }: TrackerStatusTabsProps) {
  const tabs: TabItem[] = stages.map((s) => ({ label: s.stage, count: s.count }));
  return (
    <Tabs tabs={tabs} value={view === 'Active' ? stage : undefined} onChange={onStageChange} autoIcons={false} className={clsx(className)} {...rest}>
      <span className="pst-div" aria-hidden="true" />
      {CHIPS.map((c) => {
        const n = counts[c.view];
        return (
          <button key={c.view} type="button" role="tab" aria-selected={view === c.view} data-tico="0" className={clsx('pst-chip', c.tone, view === c.view && 'on')} onClick={() => onViewChange?.(c.view)}>
            <Icon name={c.icon} size={16} color="currentColor" />
            <span>{c.view}</span>
            {n != null ? <> <span className="tab-n">{n}</span></> : null}
            {c.view === 'Exited' && pending > 0 ? <span className="pst-q" data-tip={`${pending} pending withdrawal request${pending > 1 ? 's' : ''}`} aria-label={`${pending} pending`}>{pending}</span> : null}
          </button>
        );
      })}
    </Tabs>
  );
}

/** The Exited tab's two views (9 Dec): the exited participants, or the withdrawal requests still waiting (Active participants with a request from the Student Portal). */
export type ExitedSubView = 'exited' | 'pending';

export interface TrackerExitedSwitchProps { value: ExitedSubView; exited?: number; pending?: number; onChange?: (v: ExitedSubView) => void; className?: string }

/**
 * Segmented control at the start of the table toolbar, shown on the Exited tab only (prototype `pstSeg`, 9 Dec): "Exited n" · "Pending n" (the pending count in red).
 * Same look as the toolbar's Table / Kanban switch.
 */
export function TrackerExitedSwitch({ value, exited, pending, onChange, className }: TrackerExitedSwitchProps) {
  const b = (v: ExitedSubView, label: string, n: number | undefined) => (
    <button type="button" aria-pressed={value === v} onClick={() => onChange?.(v)}
      className={clsx('h-8 px-3 rounded-lg text-sm font-medium inline-flex items-center gap-1.5', value === v ? 'bg-white text-primary-1000 shadow-sm' : 'text-grey-700 hover:text-primary-1000')}>
      {label}{n != null ? <span className={clsx('pst-seg-n', v === 'pending' && n > 0 && 'is-q')}>{n}</span> : null}
    </button>
  );
  return <span className={clsx('pst-seg inline-flex p-1 rounded-xl bg-primary-50 border border-primary-100 shrink-0', className)} role="group" aria-label="Exited view">{b('exited', 'Exited', exited)}{b('pending', 'Pending', pending)}</span>;
}
