import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Button } from '@/components/atoms/Button';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Icon in the 56 px primary-100 circle (drawn at 24 px). Prototype: `v:note`, `v:search`, `v:layers`, `v:calendar`. */
  icon?: string;
  /** Headline. */
  title: ReactNode;
  /** One line under the headline. */
  description?: ReactNode;
  /** Longest description line in px (`max-w-[420px]` on the stages empty state). */
  descriptionMaxWidth?: number;
  /** Action(s) under the text: a `Button`, or a `div.flex.gap-2.mt-2` with two buttons. */
  actions?: ReactNode;
  /** Vertical padding: `md` = `py-14` (`emptyT`, appointments), `lg` = `py-16` (table, stages). */
  size?: 'md' | 'lg';
  /** Surface drawn by the component itself: none (`emptyT` sits inside a `.card !rounded-xl`), `card` or `wcard`. */
  surface?: 'none' | 'card' | 'wcard';
  /** Table empty state (`.tbl-empty`): fades in, circle carries `text-primary-1000`, headline is `text-base`. */
  table?: boolean;
  /** Headline weight/size: `base` = `text-base font-semibold` (emptyT, table), `plain` = `font-semibold` only (card empties). */
  titleSize?: 'base' | 'plain';
}

/** Centered empty state: icon circle, headline, line of text, optional actions (prototype `emptyT`, `.tbl-empty`, stage / appointment empty cards). */
export function EmptyState({ icon = 'v:note', title, description, descriptionMaxWidth, actions, size = 'md', surface = 'none', table, titleSize = 'base', className, ...rest }: EmptyStateProps) {
  return (
    <div className={clsx(table && 'tbl-empty', surface !== 'none' && surface, size === 'lg' ? 'py-16' : 'py-14', 'flex flex-col items-center gap-2 text-center', table && 'fade-in', className)} {...rest}>
      <div className={clsx('w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center', table && 'text-primary-1000')}>
        <Icon name={icon} size={24} color={table ? undefined : 'var(--c-primary-1000)'} />
      </div>
      <div className={clsx(titleSize === 'base' ? 'text-base font-semibold text-grey-1000' : 'font-semibold text-grey-1000')}>{title}</div>
      {description && <div className="text-sm text-grey-600" style={descriptionMaxWidth ? { maxWidth: descriptionMaxWidth } : undefined}>{description}</div>}
      {actions}
    </div>
  );
}

export interface LockedStageEmptyProps {
  /** Headline. Prototype: "Visa stage hasn’t been unlocked yet". */
  title?: string;
  /** Text under it. */
  description?: string;
  /** Button label. */
  actionLabel?: string;
  /** Unlock pressed. */
  onAction?: () => void;
  className?: string;
}

/** Locked-stage empty state (Visa Info tab): padlock tile on a secondary-100 disc, text and the "Unlock Stage" button. */
export function LockedStageEmpty({
  title = 'Visa stage hasn’t been unlocked yet',
  description = 'This stage is currently unavailable to the student. Unlock it when you’re ready for them to proceed.',
  actionLabel = 'Unlock Stage',
  onAction,
  className,
}: LockedStageEmptyProps) {
  return (
    <div className={clsx('py-16 flex flex-col items-center text-center', className)}>
      <div className="relative w-[140px] h-[140px] rounded-full flex items-center justify-center" style={{ background: 'var(--c-secondary-100)' }}>
        <span className="w-14 h-14 rounded-xl bg-secondary-1000 flex items-center justify-center">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="var(--c-white)" strokeWidth="2" strokeLinecap="round">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            <circle cx="12" cy="16" r="1.4" fill="var(--c-white)" />
          </svg>
        </span>
        <span className="absolute -top-1 right-2 text-grey-300">✦</span>
        <span className="absolute bottom-6 -left-1 text-grey-300 text-xs">✦</span>
      </div>
      <div className="text-base font-semibold text-grey-1000 mt-4">{title}</div>
      <div className="text-sm text-grey-700 max-w-[340px] mt-1">{description}</div>
      <Button size="40" className="mt-3" onClick={onAction}>{actionLabel}</Button>
    </div>
  );
}
