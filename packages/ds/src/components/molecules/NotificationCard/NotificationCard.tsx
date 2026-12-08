import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { NTF_ICONS, NTF_EMPTY_ILLUSTRATION } from './notificationIcons';

/** Icon keys the notification list uses (prototype `NTF_IC`); any other value (👋 🎉) is drawn as an emoji, `avatar` as the grey user glyph. */
export const NOTIFICATION_ICON_KEYS = Object.keys(NTF_ICONS);

export interface NotificationCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Icon key (`user`, `prog`, `timer`, `doc`, `ask`, `receipt`, `bell`, `calOk`, `cal`, `calX`, `brief`, `visa`, `plane`, `abroad`, `news`, `task`, `gift`, `avatar`) or an emoji. */
  icon: string;
  /** Title (one line; text over 38 characters gets a `data-tip` with the full title). */
  title: string;
  /** Body text. */
  body: string;
  /** Time text ("Now", "12:30 AM"). */
  time: string;
  /** Unread: tinted icon disc, darker text, purple time, dot at the right; the whole card is a button that marks it read. */
  unread?: boolean;
  /** Unread card pressed (mark as read). */
  onRead?: () => void;
}

/** One notification (prototype `ntfCard`, `.ntf-c`): 40 px icon disc, title, body, time; unread cards are buttons with a dot. */
export function NotificationCard({ icon, title, body, time, unread, onRead, className, ...rest }: NotificationCardProps) {
  const emoji = !NTF_ICONS[icon] && icon !== 'avatar';
  const bg = icon === 'avatar' ? 'var(--c-primary-200)' : unread ? 'var(--c-primary-100)' : icon === '🎉' ? 'var(--raw-f9f0e9)' : 'var(--c-grey-50)';
  let svg = NTF_ICONS[icon];
  if (svg && !unread && icon === 'user') svg = svg.replace(/var\(--c-primary-1000\)/g, 'var(--c-grey-800)');
  const inner = emoji ? <span className="ntf-em">{icon}</span> : icon === 'avatar' ? <Icon name="v:user" size={20} color="var(--c-grey-600)" /> : <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: svg }} />;
  const content = (
    <>
      <span className="ntf-i" style={{ background: bg }}>{inner}</span>
      <span className="ntf-b">
        <span className="ntf-t" data-tip={title.length > 38 ? title : undefined}>{title}</span>
        <span className="ntf-s">{body}</span>
        <span className="ntf-d">{time}</span>
      </span>
      {unread && <span className="ntf-u" role="img" aria-label="Unread"><i /></span>}
    </>
  );
  return unread ? (
    <button type="button" className={clsx('ntf-c un', className)} onClick={onRead} {...(rest as HTMLAttributes<HTMLButtonElement>)}>{content}</button>
  ) : (
    <div className={clsx('ntf-c', className)} {...(rest as HTMLAttributes<HTMLDivElement>)}>{content}</div>
  );
}

/** Day heading in the notification list ("Today", "Yesterday"; prototype `.ntf-g`). */
export function NotificationGroupLabel({ children }: { children: string }) {
  return <div className="ntf-g">{children}</div>;
}

/** "No Notifications Yet" empty state with the bell illustration (prototype `NTF_EMPTY`). */
export function NotificationEmpty({ title = 'No Notifications Yet' }: { title?: string }) {
  return (
    <div className="ntf-e">
      <div className="ntf-ei" aria-hidden="true" dangerouslySetInnerHTML={{ __html: NTF_EMPTY_ILLUSTRATION }} />
      <p className="ntf-et">{title}</p>
    </div>
  );
}

/** Loading state = the Skeleton atom's NotificationSkeleton (prototype `NTF_SK`). */
export { NotificationSkeleton } from '@/components/atoms/Skeleton';
