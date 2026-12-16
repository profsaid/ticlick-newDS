import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { PageTitle, type PageTitleProps } from '@/components/molecules/PageTitle';
import { SHELL_INBOX, SHELL_SIDEBAR, SHELL_TIA } from './shellIcons';
import { NotificationBell, type BellCounts, type BellKey } from './NotificationBell';

const html = (h: string) => ({ dangerouslySetInnerHTML: { __html: h } });
const SQ = 'w-12 h-12 flex items-center justify-center rounded-2xl border border-primary-200 hover:bg-primary-50';

export interface StatusBarProps {
  /** Page title block: title, icon, back link, sub-page dropdown, toolbar. */
  page?: PageTitleProps;
  /** Replaces the page title block (any node). */
  children?: ReactNode;
  /** Notifications panel is open: bold bell, `aria-expanded`, the bell stops cycling. */
  notificationsOpen?: boolean;
  /** What the bell counts (unread notifications, open tasks, withdrawal requests). Default: 3 · 4 · 3 as in the prototype's sample data (9 Dec: withdrawals = requests of participants assigned to you). */
  bell?: BellCounts;
  /** Show this bell phase and do not cycle (`ntf` bell + purple badge · `tasks` · `wd`). Omit to cycle every second. */
  bellPhase?: BellKey;
  /** Reduced motion for the bell (no cycling, bell + total). Default: the browser setting. */
  bellReduced?: boolean;
  onMenu?: () => void;
  onAskTia?: () => void;
  /** Pointer entered the Ask Tia button (the app warms the 3D model). */
  onAskTiaHover?: () => void;
  /** The Ask Tia column is open: `aria-expanded`, pressed look. Setting it (true or false) also adds `aria-controls="tia"` and the Ctrl+J title. */
  askTiaOpen?: boolean;
  /** "Hey Tia" listening is on: green dot on the button. */
  askTiaListening?: boolean;
  /** Bell pressed; gets the tab to open in the panel (the phase the bell was showing). */
  onNotifications?: (tab: BellKey) => void;
  onInbox?: () => void;
  className?: string;
}

/** The shell's top bar (`#statusbar`, 80 px): page title / sub-page dropdown on the left; Ask Tia, the cycling Notifications bell (v1.1.0: it also carries Tasks and Withdrawals; the separate Tasks icon is gone) and Inbox on the right. */
export function StatusBar({ page = { title: 'Leads', icon: 'tc:leads' }, children, notificationsOpen = false, bell = { ntf: 3, tasks: 4, wd: 3 }, bellPhase, bellReduced, onMenu, onAskTia, onAskTiaHover, askTiaOpen, askTiaListening, onNotifications, onInbox, className }: StatusBarProps) {
  return (
    <header id="statusbar" className={clsx('h-20 shrink-0 bg-white border-b border-primary-200 flex items-center justify-between gap-3 px-6', className)}>
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button type="button" id="m-menu" className="md:hidden w-9 h-9 rounded-lg inline-flex items-center justify-center text-grey-600" aria-label="Open menu" onClick={onMenu} {...html(SHELL_SIDEBAR)} />
        {children ?? <PageTitle id="page-title" {...page} />}
      </div>
      <div className="flex items-center gap-3 shrink-0 whitespace-nowrap">
        <button
          type="button" data-act="askTia"
          className={clsx('relative h-12 flex items-center gap-2 px-3 rounded-2xl border text-base text-grey-800', askTiaOpen ? 'bg-primary-100 border-primary-700' : 'border-primary-200 hover:bg-primary-50')}
          onClick={onAskTia} onPointerEnter={onAskTiaHover}
          {...(askTiaOpen === undefined ? null : { 'aria-expanded': askTiaOpen, 'aria-controls': 'tia', title: 'Ask Tia (Ctrl+J / ⌘J)' })}
        >
          <span className="w-[30px] h-6" {...html(SHELL_TIA)} />
          <span>Ask Tia</span>
          {askTiaListening ? <span className="absolute top-[5px] right-[5px] w-2 h-2 rounded-full bg-green-500 ring-2 ring-white" aria-hidden="true" /> : null}
        </button>
        <NotificationBell counts={bell} open={notificationsOpen} phase={bellPhase} reduced={bellReduced} onClick={onNotifications} />
        <button type="button" className={SQ} aria-label="Inbox" title="Inbox" onClick={onInbox} {...html(SHELL_INBOX)} />
      </div>
    </header>
  );
}
