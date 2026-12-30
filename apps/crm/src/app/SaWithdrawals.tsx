/**
 * The Study Abroad requests of the bell's Withdrawals tab, after the Cultural Exchange ones (prototype `bellWd`, 15 Dec). Lives in `app/`: it joins the shared
 * shell slots with the Study Abroad tracker's records and dialogs.
 */
import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { ShellSlotsProvider, useShellSlots, type ShellSlots } from '@/components/organisms/AppShell';
import { SA_WITHDRAWALS } from '@/components/organisms/NotificationsPanel/fixtures';
import { askSaRequest, getRec, useSaVersion } from '@crm/features/study-abroad/tracker/store';
import { setSaProgram } from '@crm/shared/program/useProgram';

const Dialog = lazy(() => import('@crm/features/study-abroad/tracker/withdrawals'));

export function SaWithdrawalSlots({ children }: { children: ReactNode }) {
  const parent = useShellSlots();
  const version = useSaVersion();
  const [ask, setAsk] = useState<{ program: string; id: string; action: 'accept' | 'reject'; n: number } | null>(null);
  const live = useMemo(() => SA_WITHDRAWALS.filter((w) => {
    const r = getRec(w.sa!, w.id);
    return !r || (r.pst === 'Active' && !!r.wreq);
  }), [version]); // eslint-disable-line react-hooks/exhaustive-deps
  const slots = useMemo<ShellSlots>(() => ({
    ...parent,
    withdrawals: [...(parent.withdrawals ?? []), ...live],
    withdrawalsTotal: (parent.withdrawals ?? []).length,
    onWithdrawal: (action, r) => {
      if (!r.sa) { parent.onWithdrawal?.(action, r); return; }
      if (action === 'accept' || action === 'reject') { setAsk((a) => ({ program: r.sa!, id: r.id, action, n: (a?.n ?? 0) + 1 })); return; }
      setSaProgram(r.sa);
      askSaRequest(r.id);
      window.location.hash = '#sa/tracker';
    },
  }), [parent, live]);
  return (
    <ShellSlotsProvider value={slots}>
      {children}
      {ask ? <Suspense fallback={null}><Dialog key={ask.n} program={ask.program} id={ask.id} action={ask.action} /></Suspense> : null}
    </ShellSlotsProvider>
  );
}
