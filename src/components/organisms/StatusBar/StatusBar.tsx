import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { PageTitle, type PageTitleProps } from '@/components/molecules/PageTitle';
import { SHELL_BELLON, SHELL_INBOX, SHELL_NAVBELL, SHELL_NAVTASK, SHELL_SIDEBAR, SHELL_TIA } from './shellIcons';

const html = (h: string) => ({ dangerouslySetInnerHTML: { __html: h } });
const SQ = 'w-12 h-12 flex items-center justify-center rounded-2xl border border-primary-200 hover:bg-primary-50';

export interface StatusBarProps {
  /** Page title block: title, icon, back link, sub-page dropdown, toolbar. */
  page?: PageTitleProps;
  /** Replaces the page title block (any node). */
  children?: ReactNode;
  /** Notifications panel is open: bell turns filled purple, `aria-expanded`. */
  notificationsOpen?: boolean;
  onMenu?: () => void;
  onAskTia?: () => void;
  onTasks?: () => void;
  onNotifications?: () => void;
  onInbox?: () => void;
  className?: string;
}

/** The shell's top bar (`#statusbar`, 80 px): page title / sub-page dropdown on the left; Ask Tia, Tasks, Notifications bell and Inbox on the right. */
export function StatusBar({ page = { title: 'Leads', icon: 'tc:leads' }, children, notificationsOpen = false, onMenu, onAskTia, onTasks, onNotifications, onInbox, className }: StatusBarProps) {
  return (
    <header id="statusbar" className={clsx('h-20 shrink-0 bg-white border-b border-primary-200 flex items-center justify-between gap-3 px-6', className)}>
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button type="button" id="m-menu" className="md:hidden w-9 h-9 rounded-lg inline-flex items-center justify-center text-grey-600" aria-label="Open menu" onClick={onMenu} {...html(SHELL_SIDEBAR)} />
        {children ?? <PageTitle id="page-title" {...page} />}
      </div>
      <div className="flex items-center gap-3 shrink-0 whitespace-nowrap">
        <button type="button" className="h-12 flex items-center gap-2 px-3 rounded-2xl border border-primary-200 text-base text-grey-800 hover:bg-primary-50" onClick={onAskTia}>
          <span className="w-[30px] h-6" {...html(SHELL_TIA)} />
          <span>Ask Tia</span>
        </button>
        <button type="button" className={SQ} aria-label="Tasks" onClick={onTasks} {...html(SHELL_NAVTASK)} />
        <button type="button" aria-haspopup="dialog" aria-expanded={notificationsOpen} className={SQ} aria-label="Notifications" onClick={onNotifications} {...html(notificationsOpen ? SHELL_BELLON : SHELL_NAVBELL)} />
        <button type="button" className={SQ} aria-label="Inbox" title="Inbox" onClick={onInbox} {...html(SHELL_INBOX)} />
      </div>
    </header>
  );
}
