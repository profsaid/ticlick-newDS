import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { UserMenu } from '@/components/organisms/UserMenu';
import { Toast } from '@/components/molecules/Toast';
import { AppShell } from '@/components/organisms/AppShell';
import { SideMenu, GROUPS } from '@/components/organisms/SideMenu';
import { CommandPalette } from '@/components/organisms/CommandPalette';
import { NotificationsPanel, type NotificationsTab } from '@/components/organisms/NotificationsPanel';
import { NOTIFICATIONS, NOTIFICATION_TASKS, NOTIFICATION_WITHDRAWALS, myWithdrawals } from '@/components/organisms/NotificationsPanel/fixtures';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { BigToast } from '@/components/molecules/BigToast';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { useShellSlots } from '@/components/organisms/AppShell';
import { routeShell, menuActive } from './shell';

/* Shell state kept while the app runs (prototype `S.menuOpen`, `S.collapsed`): which menu group is open and whether the side menu is collapsed. */
const shell = { open: null as Record<string, boolean> | null, collapsed: null as boolean | null };
const go = (h: string) => { window.location.hash = `#${h}`; };
/** Where "My Profile" was opened from (prototype `S.bkFrom`): its back button returns there. */
export const myProfileOrigin = { from: null as string | null };

export interface PageFrameProps {
  /** Prototype route (`leads`, `sa/tracker`, `create/info` …): sets the side menu and the page title. */
  route: string;
  /** Side menu collapsed to 80 px. */
  menuCollapsed?: boolean;
  /** Replaces the route's page title. */
  title?: string;
  /** Replaces the route's page title icon (`vx:` / `tc:` name). */
  icon?: string;
  /** Status-bar toolbar after the title (`PAGE_TB`): program chip, page chips, dashboard toggle. */
  toolbar?: ReactNode;
  /** Page came from the Tracker (profile pages keep the Tracker active in the menu). */
  from?: 'tracker' | 'other';
  /** Wizard pages hide the status bar: the page fills the whole area right of the side menu. */
  noStatusBar?: boolean;
  /** Study Abroad is not in the agency's plan: its menu items show the lock (`S.saSub=false`). */
  saLocked?: boolean;
  /** Replaces `<main id="page">` content. */
  children?: ReactNode;
}

/** The CRM shell for one route: SideMenu + StatusBar + `<main id="page">`. Every page template sits inside it. */
export function PageFrame({ route: pageRoute, menuCollapsed, title, icon, toolbar, from, noStatusBar, saLocked, children }: PageFrameProps) {
  const slots = useShellSlots();
  const route = slots.moduleRoute?.(pageRoute) ?? pageRoute;
  const s = { ...routeShell(route, { collapsed: menuCollapsed, from, title }) };
  if (icon) s.page = { ...s.page, icon };
  /* open withdrawal requests: the app's live list (accepted / rejected ones leave it), else the sample data */
  const wdAll = slots.withdrawals ?? NOTIFICATION_WITHDRAWALS;
  const [acc, setAcc] = useState<{ left: number; bottom: number } | null>(null);
  const [org, setOrg] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!acc) return;
    const close = () => setAcc(null);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('click', close);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', key); };
  }, [acc]);
  const ORGS = [{ name: 'Fawry', country: 'Egypt' }, { name: 'Fawry', country: 'Jordan' }];
  const [, force] = useState(0);
  const [cmdk, setCmdk] = useState(false);
  const [ntf, setNtf] = useState<{ tab: NotificationsTab; right: number; top: number } | null>(null);
  const [ntfItems, setNtfItems] = useState(NOTIFICATIONS);
  const [sub, setSub] = useState<HTMLElement | null>(null);
  const [big, setBig] = useState<{ text: string; undo: () => void } | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmdk(true); } };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, []);
  const [g0] = menuActive(route, from);
  if (shell.open) s.menu = { ...s.menu, expanded: shell.open };
  if (shell.collapsed != null && menuCollapsed == null) s.menu = { ...s.menu, collapsed: shell.collapsed };
  /* prototype `menuGroup` (a group's name opens it and goes to its first page) / `menuChev` (the chevron opens or closes it); one group open at a time */
  const toggleGroup = (g: string) => { const cur = shell.open ?? (s.menu.expanded as Record<string, boolean>) ?? {}; shell.open = cur[g] ? { ...cur, [g]: false } : { [g]: true }; force((n) => n + 1); };
  s.menu = {
    ...s.menu,
    onToggleGroup: toggleGroup,
    onToggleCollapsed: () => { shell.collapsed = !s.menu.collapsed; force((n) => n + 1); },
    onSearch: () => setCmdk(true),
  };
  void g0;
  s.menu = {
    ...s.menu,
    account: { initials: 'SG', name: 'Saeed gamal', org: `${ORGS[org].name} - ${ORGS[org].country}` },
    accountOpen: !!acc,
    onAccountClick: (e) => {
      e.stopPropagation();
      const r = e.currentTarget.getBoundingClientRect();
      setAcc(acc ? null : { left: Math.min(r.left, window.innerWidth - 320), bottom: window.innerHeight - r.top + 8 });
    },
  };
  const pages = [['Leads', 'leads', 'tc:leads'], ['Follow-ups', 'leads/follow-ups', 'tc:leads'], ...Object.values(GROUPS).flatMap((G) => G.subs.map((x) => [`${G.label} › ${x[1]}`, x[2], `tc:${G.icon.replace(/^tc-/, '')}`]))].map(([label, href, icon]) => ({ label, href, icon }));
  const [gNow, subNow] = menuActive(route, from);
  const layer = (
    <>
      {cmdk ? <CommandPalette pages={pages} onClose={() => setCmdk(false)} onPick={(_k, t) => { setCmdk(false); go(t); }} /> : null}
      {ntf ? (
        <>
          <div className="fixed inset-0 z-[359]" onClick={() => setNtf(null)} />
          <NotificationsPanel items={ntfItems} tasks={NOTIFICATION_TASKS} withdrawals={myWithdrawals(wdAll)} withdrawalsAll={slots.withdrawalsTotal ?? wdAll.length} tab={ntf.tab} style={{ position: 'fixed', right: ntf.right, top: ntf.top, zIndex: 360 }}
            onTab={(t) => setNtf({ ...ntf, tab: t })} onClose={() => setNtf(null)}
            onRead={(id) => setNtfItems((l) => l.map((x) => (x.id === id ? { ...x, unread: false } : x)))}
            onMarkAll={() => { const prev = ntfItems; setNtfItems((l) => l.map((x) => ({ ...x, unread: false }))); setBig({ text: 'All notifications marked as read', undo: () => setNtfItems(prev) }); }}
            onTaskOpen={() => { setNtf(null); go('tasks'); }}
            onWithdrawalOpen={(id) => { setNtf(null); const r = wdAll.find((x) => x.id === id); if (r?.sa && slots.onWithdrawal) slots.onWithdrawal('open', r); else go(`profile/${id}`); }}
            onWithdrawalAccept={(id) => { setNtf(null); if (slots.onWithdrawal) slots.onWithdrawal('accept', wdAll.find((r) => r.id === id)!); else go(`profile/${id}`); }}
            onWithdrawalReject={(id) => { setNtf(null); if (slots.onWithdrawal) slots.onWithdrawal('reject', wdAll.find((r) => r.id === id)!); else go(`profile/${id}`); }}
            onShowAllWithdrawals={() => { setNtf(null); const r = myWithdrawals(wdAll).find((x) => !x.sa) ?? wdAll.find((x) => !x.sa); if (slots.onWithdrawal && r) slots.onWithdrawal('all', r); else go('tracker'); }} />
        </>
      ) : null}
      {big ? <BigToast message={big.text} onUndo={() => { big.undo(); setBig(null); }} onClose={() => setBig(null)} /> : null}
      {sub && gNow && GROUPS[gNow] ? (
        <DropdownMenu open anchor={sub} items={GROUPS[gNow].subs.map((x) => x[1])} current={GROUPS[gNow].subs.find((x) => x[0] === subNow)?.[1]} onClose={() => setSub(null)}
          onPick={(v) => { setSub(null); const n = GROUPS[gNow].subs.find((x) => x[1] === v); if (n && n[0] !== subNow) go(n[2]); }} />
      ) : null}
      {acc ? (
        <div onClick={(e) => e.stopPropagation()}>
          <UserMenu organizations={ORGS} current={org} sound={slots.sound ?? true} style={{ left: acc.left, bottom: acc.bottom, top: 'auto' }}
            onOrganization={(i) => { setAcc(null); if (i !== org) { setOrg(i); setMsg(`Switched to ${ORGS[i].name} ${ORGS[i].country}`); } }}
            onAction={(a) => {
              setAcc(null);
              if (a === 'My Profile') { if (route !== 'my-profile') myProfileOrigin.from = window.location.hash || null; go('my-profile'); return; }
              setMsg(`${a} — not part of this flow`);
            }}
            onSound={(v) => slots.onSound?.(v)} />
        </div>
      ) : null}
      {msg ? <Toast key={msg} message={msg} autoClose onClose={() => setMsg(null)} /> : null}
    </>
  );
  if (saLocked) s.menu = { ...s.menu, saLocked: true };
  if (noStatusBar) {
    return (
      <TooltipProvider>
        <div className="flex overflow-hidden" style={{ height: '100vh' }}>
          <SideMenu {...s.menu} />
          <div className="flex-1 min-w-0 flex flex-col"><main id="page" className="flex-1 min-h-0 overflow-auto bg-app-bg">{children}</main></div>
          {slots.aside}
          {layer}
        </div>
      </TooltipProvider>
    );
  }
  return (
    <TooltipProvider>
      <AppShell
        menu={s.menu} aside={slots.aside}
        statusBar={{
          page: { ...s.page, toolbar, menuOpen: !!sub, onTitleClick: () => { const el = document.activeElement as HTMLElement | null; if (el && el !== document.body) setSub(sub ? null : el); } },
          notificationsOpen: !!ntf, bell: { ntf: ntfItems.filter((i) => i.unread).length, tasks: NOTIFICATION_TASKS.length, wd: myWithdrawals(wdAll).length },
          onNotifications: (tab) => { if (ntf) { setNtf(null); return; } const el = document.activeElement as HTMLElement | null; const r = el?.getBoundingClientRect(); setNtf({ tab: (tab as NotificationsTab) ?? 'ntf', right: r ? Math.max(8, window.innerWidth - r.right) : 16, top: r ? r.bottom + 8 : 64 }); },
          onInbox: () => setMsg('Inbox — not part of this flow'),
          onAskTia: slots.onAskTia, onAskTiaHover: slots.onAskTiaHover, askTiaOpen: slots.askTiaOpen, askTiaListening: slots.askTiaListening }}
      >{children}</AppShell>
      {layer}
    </TooltipProvider>
  );
}
