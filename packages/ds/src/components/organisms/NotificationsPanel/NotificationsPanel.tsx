import { Fragment, type CSSProperties } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { NotificationCard, NotificationEmpty, NotificationGroupLabel } from '@/components/molecules/NotificationCard';
import { NotificationSkeleton } from '@/components/atoms/Skeleton';
import { SHELL_NAVTASK, SHELL_NTFTICK, SHELL_NTFX } from '@/components/organisms/StatusBar/shellIcons';

export interface NotificationItem {
  id: number;
  /** Icon key or emoji (see NotificationCard). */
  icon: string;
  title: string;
  body: string;
  time: string;
  /** `t` = Today, `y` = Yesterday. */
  day: 't' | 'y';
  unread?: boolean;
}

/** Tabs of the panel (prototype `BELL_TABS()` keys): Notifications (purple) · Tasks (orange) · Withdrawals (red). */
export type NotificationsTab = 'ntf' | 'tasks' | 'wd';

/** One open task of the Tasks tab (prototype `bellTasks()` row). */
export interface NotificationTask {
  id: string;
  name: string;
  /** Task code, e.g. `TSK-26-0034`. */
  code: string;
  /** Due date text, e.g. `30 Nov 2026`. */
  due: string;
  /** Priority: Low · Medium · High · Urgent. */
  priority: string;
  /** Open · In progress · Overdue (Overdue is red). */
  status: string;
}

/** One withdrawal request of the Withdrawals tab (prototype `bellWd()` row: an Active participant with a request). */
export interface NotificationWithdrawal {
  id: string;
  /** Participant name (opens the profile). */
  name: string;
  program: string;
  /** The student's words. */
  why: string;
  /** Date text the request was sent. */
  at: string;
  /** Staff member the participant is assigned to (the tab lists the signed-in member's requests). */
  assigned?: string;
  /** A Study Abroad application: its program (`program` reads "<program> · <school>"). */
  sa?: string;
}

export interface NotificationsPanelProps {
  items: NotificationItem[];
  /** Active tab. Default `ntf`. */
  tab?: NotificationsTab;
  /** Open tasks (Tasks tab and its count). */
  tasks?: NotificationTask[];
  /** Withdrawal requests of the participants assigned to you (Withdrawals tab and its count). */
  withdrawals?: NotificationWithdrawal[];
  /** Every open request, whoever is assigned: "Show all withdrawals <n>" is pinned at the bottom of the Withdrawals tab (hidden at 0). */
  withdrawalsAll?: number;
  /** "Show all withdrawals" pressed (the prototype opens Tracker › Exited › Pending on the first request's program). */
  onShowAllWithdrawals?: () => void;
  /** First load finished; `false` shows the skeleton. */
  loaded?: boolean;
  onTab?: (tab: NotificationsTab) => void;
  /** One unread card pressed. */
  onRead?: (id: number) => void;
  /** "Mark all as read" pressed (the icon in the header, Notifications tab only; disabled when nothing is unread). */
  onMarkAll?: () => void;
  /** A task card pressed (the prototype opens the Tasks page). */
  onTaskOpen?: (id: string) => void;
  /** A participant name pressed (opens the profile). */
  onWithdrawalOpen?: (id: string) => void;
  /** "Review and accept" pressed (opens the exit dialog as Withdrawn). */
  onWithdrawalAccept?: (id: string) => void;
  /** Reject pressed (asks for the reason, then the participant stays active). */
  onWithdrawalReject?: (id: string) => void;
  onClose?: () => void;
  /** Draw in the page flow (stories) instead of `position: fixed`. */
  inline?: boolean;
  style?: CSSProperties;
  className?: string;
}

const TABS: Array<{ k: NotificationsTab; l: string }> = [{ k: 'ntf', l: 'Notifications' }, { k: 'tasks', l: 'Tasks' }, { k: 'wd', l: 'Withdrawals' }];
const TASK_ICON = SHELL_NAVTASK.replace(/var\(--c-grey-800\)/g, 'var(--c-secondary-1000)');

/**
 * Notifications panel (`ntfOpen`, `ntfDraw`, v1.1.0): tabs Notifications (purple) · Tasks (orange) · Withdrawals (red) with counts; "Mark all as read" is an icon in the header (Notifications tab only);
 * Notifications = cards grouped Today / Yesterday, Tasks = open tasks ("No open tasks"), Withdrawals = requests from the Student Portal with Accept / Reject ("No withdrawal requests"); loading skeleton, empty state.
 */
export function NotificationsPanel({
  items, tab = 'ntf', tasks = [], withdrawals = [], withdrawalsAll = 0, loaded = true, onTab, onRead, onMarkAll, onTaskOpen, onWithdrawalOpen, onWithdrawalAccept, onWithdrawalReject, onShowAllWithdrawals, onClose, inline, style, className,
}: NotificationsPanelProps) {
  const anyUnread = loaded && items.some((i) => i.unread);
  const counts: Record<NotificationsTab, number> = { ntf: items.filter((i) => i.unread).length, tasks: tasks.length, wd: withdrawals.length };
  let body;
  if (!loaded) body = <NotificationSkeleton />;
  else if (tab === 'tasks') {
    body = !tasks.length ? <div className="bt-none">No open tasks</div> : (
      <>
        <NotificationGroupLabel>Open tasks</NotificationGroupLabel>
        {tasks.map((t) => (
          <button key={t.id} type="button" className="ntf-c" onClick={() => onTaskOpen?.(t.id)}>
            <span className="ntf-i" style={{ background: 'var(--c-secondary-100)' }}><span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: TASK_ICON }} /></span>
            <span className="ntf-b">
              <span className="ntf-t">{t.name}</span>
              <span className="ntf-s">{t.code} · Due {t.due} · {t.priority} priority</span>
              <span className={clsx('ntf-d', t.status === 'Overdue' && '!text-red-600')}>{t.status}</span>
            </span>
          </button>
        ))}
      </>
    );
  } else if (tab === 'wd') {
    body = !withdrawals.length ? <div className="bt-none">No withdrawal requests for students assigned to you</div> : (
      <>
        <NotificationGroupLabel>From the Student Portal · assigned to you</NotificationGroupLabel>
        {withdrawals.map((r) => (
          <div key={r.id} className="ntf-c bw-c">
            <span className="ntf-i" style={{ background: 'var(--raw-fdf2f2)' }}><Icon name="vx:logout" size={22} color="var(--c-red-600)" /></span>
            <span className="ntf-b">
              <button type="button" className="ntf-t text-left hover:underline" onClick={() => onWithdrawalOpen?.(r.id)}>{r.name}</button>
              <span className="ntf-s">{r.program} · “{r.why}”</span>
              <span className="ntf-d">{r.at}</span>
              <span className="flex gap-2 mt-2">
                <button type="button" className="btn btn-red h-8 px-3 !text-xs" onClick={() => onWithdrawalAccept?.(r.id)}>Review and accept</button>
                <button type="button" className="btn btn-w h-8 px-3 !text-xs" onClick={() => onWithdrawalReject?.(r.id)}>Reject</button>
              </span>
            </span>
          </div>
        ))}
      </>
    );
  } else if (!items.length) body = <NotificationEmpty />;
  else {
    body = (['t', 'y'] as const).map((d) => {
      const g = items.filter((i) => i.day === d);
      return g.length ? (
        <Fragment key={d}>
          <NotificationGroupLabel>{d === 't' ? 'Today' : 'Yesterday'}</NotificationGroupLabel>
          {g.map((i) => <NotificationCard key={i.id} icon={i.icon} title={i.title} body={i.body} time={i.time} unread={i.unread} onRead={() => onRead?.(i.id)} />)}
        </Fragment>
      ) : null;
    });
  }
  return (
    <div className={clsx('pop2 ntf', className)} role="dialog" aria-label="Notifications" tabIndex={-1} style={{ ...(inline ? { position: 'static' } : null), ...style }}>
      <div className="ntf-h">
        <h2>Notifications</h2>
        {tab === 'ntf' ? (
          <button type="button" className="ntf-m ml-auto mr-1" disabled={!anyUnread} aria-label="Mark all as read" title="Mark all as read" onClick={onMarkAll}>
            <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: SHELL_NTFTICK }} />
          </button>
        ) : null}
        <button type="button" className="ntf-x" aria-label="Close notifications" onClick={onClose} dangerouslySetInnerHTML={{ __html: SHELL_NTFX }} />
      </div>
      <div className="ntf-r">
        <div className="ntf-tabs" role="tablist">
          {TABS.map((x) => (
            <button key={x.k} type="button" role="tab" data-tico="0" className={clsx('ntf-tab', `bt-${x.k}`, tab === x.k && 'on')} aria-selected={tab === x.k} onClick={() => onTab?.(x.k)}>
              {x.l}
              {counts[x.k] ? <span className="bt-n">{counts[x.k]}</span> : null}
            </button>
          ))}
        </div>
      </div>
      <div className="ntf-l" role="tabpanel">{body}</div>
      {tab === 'wd' && withdrawalsAll ? <button type="button" className="ntf-all" onClick={onShowAllWithdrawals}>Show all withdrawals<span className="ntf-all-n">{withdrawalsAll}</span></button> : null}
    </div>
  );
}
