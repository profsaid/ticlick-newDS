import { useMemo, type ReactNode } from 'react';
import { ShellSlotsProvider, useShellSlots, type ShellSlots } from '@/components/organisms/AppShell';
import { NOTIFICATION_WITHDRAWALS } from '@/components/organisms/NotificationsPanel/fixtures';
import type { NotificationWithdrawal } from '@/components/organisms/NotificationsPanel/NotificationsPanel';
import { usePaxChangesAll, requestStatus, openTrackerPending } from './paxStatus';

/**
 * The bell's Withdrawals tab on live data (prototype `wdAllL()` / `bellWd()`, 9 Dec): a request leaves the list once it is accepted (Exited) or rejected.
 * "Review and accept" / Reject start the same status change as the participant's status menu; "Show all withdrawals" opens Tracker › Exited › Pending
 * on the first request's program (prototype `data-ntf="wdAll"`). Adds these to the shell slots the app already provides (Ask Tia).
 */
export function WithdrawalSlots({ children }: { children: ReactNode }) {
  const parent = useShellSlots();
  const changed = usePaxChangesAll();
  const live = useMemo(() => NOTIFICATION_WITHDRAWALS.filter((r) => {
    const c = changed[`${r.program}|${r.id}`];
    return !c || (!c.deleted && c.status === 'Active' && !!c.withdrawalRequest);
  }), [changed]);
  const slots = useMemo<ShellSlots>(() => ({
    ...parent,
    withdrawals: live,
    onWithdrawal: (action, r: NotificationWithdrawal) => {
      if (action === 'all') { openTrackerPending(r.program); return; }
      requestStatus({ id: r.id, name: r.name, program: r.program, stage: '', status: 'Active', withdrawalRequest: { at: r.at, why: r.why } }, action === 'accept' ? 'wAccept' : 'wReject');
    },
  }), [parent, live]);
  return <ShellSlotsProvider value={slots}>{children}</ShellSlotsProvider>;
}
