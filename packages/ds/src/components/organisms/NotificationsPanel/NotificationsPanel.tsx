import { Fragment, type CSSProperties } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { NotificationCard, NotificationEmpty, NotificationGroupLabel } from '@/components/molecules/NotificationCard';
import { NotificationSkeleton } from '@/components/atoms/Skeleton';
import { SHELL_NTFTICK, SHELL_NTFX } from '@/components/organisms/StatusBar/shellIcons';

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

export interface NotificationsPanelProps {
  items: NotificationItem[];
  /** Active tab. */
  tab?: 'all' | 'unread';
  /** First load finished; `false` shows the skeleton. */
  loaded?: boolean;
  onTab?: (tab: 'all' | 'unread') => void;
  /** One unread card pressed. */
  onRead?: (id: number) => void;
  /** "Mark all as read" pressed (disabled when nothing is unread). */
  onMarkAll?: () => void;
  onClose?: () => void;
  /** Draw in the page flow (stories) instead of `position: fixed`. */
  inline?: boolean;
  style?: CSSProperties;
  className?: string;
}

/** Notifications panel (`ntfOpen`, `ntfDraw`): All / Unread tabs, Mark all as read, cards grouped Today / Yesterday, loading skeleton, empty state. */
export function NotificationsPanel({ items, tab = 'all', loaded = true, onTab, onRead, onMarkAll, onClose, inline, style, className }: NotificationsPanelProps) {
  const anyUnread = loaded && items.some((i) => i.unread);
  const list = tab === 'unread' ? items.filter((i) => i.unread) : items;
  return (
    <div className={clsx('pop2 ntf', className)} role="dialog" aria-label="Notifications" tabIndex={-1} style={{ ...(inline ? { position: 'static' } : null), ...style }}>
      <div className="ntf-h">
        <h2>Notifications</h2>
        <button type="button" className="ntf-x" aria-label="Close notifications" onClick={onClose} dangerouslySetInnerHTML={{ __html: SHELL_NTFX }} />
      </div>
      <div className="ntf-r">
        <div className="ntf-tabs" role="tablist">
          {([['all', 'All'], ['unread', 'Unread']] as const).map(([v, l]) => (
            <button key={v} type="button" role="tab" data-tico="1" className={clsx('ntf-tab', tab === v && 'on', v === 'all' && 'has-tico')} aria-selected={tab === v} onClick={() => onTab?.(v)}>
              {v === 'all' && <span className="tico"><Icon name="vx:layer" size={18} /></span>}
              {l}
            </button>
          ))}
        </div>
        <button type="button" className="ntf-m" disabled={!anyUnread} onClick={onMarkAll}>
          <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: SHELL_NTFTICK }} />
          <span>Mark all as read</span>
        </button>
      </div>
      <div className="ntf-l" role="tabpanel">
        {!loaded ? (
          <NotificationSkeleton />
        ) : !list.length ? (
          <NotificationEmpty />
        ) : (
          (['t', 'y'] as const).map((d) => {
            const g = list.filter((i) => i.day === d);
            return g.length ? (
              <Fragment key={d}>
                <NotificationGroupLabel>{d === 't' ? 'Today' : 'Yesterday'}</NotificationGroupLabel>
                {g.map((i) => <NotificationCard key={i.id} icon={i.icon} title={i.title} body={i.body} time={i.time} unread={i.unread} onRead={() => onRead?.(i.id)} />)}
              </Fragment>
            ) : null;
          })
        )}
      </div>
    </div>
  );
}
