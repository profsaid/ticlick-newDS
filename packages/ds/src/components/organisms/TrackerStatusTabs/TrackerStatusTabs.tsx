import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tabs } from '@/components/molecules/Tabs';
import type { TabItem } from '@/components/molecules/Tabs';
import type { HTMLAttributes, KeyboardEvent } from 'react';

/** The view of the CE Tracker: Active (one of the stage tabs) or one of the two status tabs (prototype `pstCur()`). 13 Dec: Archived is no tab — it is the last Filter panel field. */
export type TrackerView = 'Active' | 'Completed' | 'Exited';

/** A stage tab: its name and the number of Active participants in it. */
export interface TrackerStage { stage: string; count?: number }

export interface TrackerStatusTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Stage tabs in order (prototype `EX_STG`: Profile · Ticket · Interview · Visa · Travel), each with its count of Active participants. */
  stages: TrackerStage[];
  /** The chosen stage. It is drawn selected only while the view is `Active`. */
  stage?: string;
  /** The view: `Active` = a stage tab is selected · `Completed` / `Exited` = that tab is selected (underline in its colour) and no stage tab is. Default `Active`. */
  view?: TrackerView;
  /** Counts on the two status tabs (participants of this program with that status, archived ones left out unless the Archived filter asks for them). */
  counts?: Partial<Record<'Completed' | 'Exited', number>>;
  /** Open withdrawal requests of this program: a red count after Exited, and the Pending count. */
  pending?: number;
  /** Exited view only: `true` = the Pending sub-tab is chosen (Active participants with a withdrawal request), `false` = Confirmed. */
  pendingOn?: boolean;
  /** A stage tab pressed (prototype `paxTab`: the view goes back to Active). */
  onStageChange?: (stage: string) => void;
  /** Completed / Exited pressed (prototype `pstView`). Exited opens on Pending (9 Dec 20:23). */
  onViewChange?: (view: Exclude<TrackerView, 'Active'>) => void;
  /** Pending / Confirmed pressed (prototype `pstPend`). */
  onPendingChange?: (pending: boolean) => void;
}

const TABS: Array<{ view: Exclude<TrackerView, 'Active'>; tone: 'is-g' | 'is-r'; icon: string }> = [
  { view: 'Completed', tone: 'is-g', icon: 'vx:tick-circle' },
  { view: 'Exited', tone: 'is-r', icon: 'vx:logout' },
];

/**
 * CE Tracker tab row (prototype `paxPage` `.tabrow` + `pstTabs`, 13 Dec): the stage tabs (Active participants), a divider,
 * then Completed (green) · Exited (red) as underline tabs with an icon, in their own colour. Exited carries a red count of pending withdrawal requests;
 * when it is chosen, Pending (orange) | Confirmed sit in their own row under the tabs (16 Dec), after "Show".
 */
export function TrackerStatusTabs({ stages, stage, view = 'Active', counts = {}, pending = 0, pendingOn = false, onStageChange, onViewChange, onPendingChange, className, ...rest }: TrackerStatusTabsProps) {
  const tabs: TabItem[] = stages.map((s) => ({ label: s.stage, count: s.count }));
  const key = (v: boolean) => (e: KeyboardEvent<HTMLSpanElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPendingChange?.(v); } };
  const subs = view === 'Exited' ? (
    /* 16 Dec (prototype `moveSubs`): Pending | Confirmed sit in their own row under the tabs, after "Show" */
    <div className="px-4 pt-3 flex items-center gap-2 text-sm text-grey-600 sub-row">
      <span>Show</span>
      <span className="fu-chips" style={{ marginLeft: 0 }}>
        {([[true, 'Pending', pending, 'is-o'], [false, 'Confirmed', counts.Exited ?? 0, '']] as const).map(([v, l, n, x]) => (
          <span key={l} role="button" tabIndex={0} aria-pressed={v === pendingOn} className={clsx('fu-chip', x, v === pendingOn && 'on')} onClick={() => onPendingChange?.(v)} onKeyDown={key(v)}>
            {l}<span className="text-xs pst-sn">{n}</span>
          </span>
        ))}
      </span>
    </div>
  ) : null;
  return (
    <>
    <Tabs tabs={tabs} value={view === 'Active' ? stage : undefined} onChange={onStageChange} autoIcons={false} className={clsx(className)} {...rest}>
      <span className="pst-div" aria-hidden="true" />
      {TABS.map((c) => (
        <button key={c.view} type="button" role="tab" aria-selected={view === c.view} data-tico="0" className={clsx('pst-tab', c.tone, view === c.view && 'on')} onClick={() => onViewChange?.(c.view)}>
          <Icon name={c.icon} size={18} color="currentColor" />
          <span>{c.view}</span>
          <span className="tab-n">{counts[c.view] ?? 0}</span>
          {c.view === 'Exited' && pending ? <span className="pst-q" data-tip={`${pending} pending withdrawal request${pending > 1 ? 's' : ''}`} aria-label={`${pending} pending`}>{pending}</span> : null}
        </button>
      ))}
    </Tabs>
    {subs}
    </>
  );

}
