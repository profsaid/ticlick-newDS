import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { UserMenu } from '@/components/organisms/UserMenu';
import { Toast } from '@/components/molecules/Toast';
import { AppShell } from '@/components/organisms/AppShell';
import { SideMenu } from '@/components/organisms/SideMenu';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { useShellSlots } from '@/components/organisms/AppShell';
import { routeShell } from './shell';

export interface PageFrameProps {
  /** Prototype route (`leads`, `sa/tracker`, `create/info` …): sets the side menu and the page title. */
  route: string;
  /** Side menu collapsed to 80 px. */
  menuCollapsed?: boolean;
  /** Replaces the route's page title. */
  title?: string;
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
export function PageFrame({ route, menuCollapsed, title, toolbar, from, noStatusBar, saLocked, children }: PageFrameProps) {
  const s = { ...routeShell(route, { collapsed: menuCollapsed, from, title }) };
  const slots = useShellSlots();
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
  const layer = (
    <>
      {acc ? (
        <div onClick={(e) => e.stopPropagation()}>
          <UserMenu organizations={ORGS} current={org} sound={slots.sound ?? true} style={{ left: acc.left, bottom: acc.bottom, top: 'auto' }}
            onOrganization={(i) => { setAcc(null); if (i !== org) { setOrg(i); setMsg(`Switched to ${ORGS[i].name} ${ORGS[i].country}`); } }}
            onAction={(a) => { setAcc(null); setMsg(`${a} — not part of this flow`); }}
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
        statusBar={{ page: { ...s.page, toolbar }, onAskTia: slots.onAskTia, onAskTiaHover: slots.onAskTiaHover, askTiaOpen: slots.askTiaOpen, askTiaListening: slots.askTiaListening }}
      >{children}</AppShell>
      {layer}
    </TooltipProvider>
  );
}
