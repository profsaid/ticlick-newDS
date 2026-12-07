import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export type BannerTone = 'hint' | 'success' | 'danger';
export type BannerLayout = 'card' | 'alert' | 'strip';

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** `hint` = the secondary-100 `hintBox`; `success` = green strip (approved); `danger` = red strip (rejected, failed). */
  tone?: BannerTone;
  /** `card` = icon, bold title, text and a button (SA review header) · `alert` = icon and one text line with a link at the end (failed reminders) · `strip` = text only (SA peek). Ignored for `hint`. */
  layout?: BannerLayout;
  /** Bold first line (`card` layout). */
  title?: ReactNode;
  /** Text. */
  children?: ReactNode;
  /** Button or link at the end (`card`, `alert`). */
  action?: ReactNode;
}

const TONE = {
  success: { box: 'bg-green-50 border border-green-100', title: 'text-green-800', body: 'text-green-800/80', strip: 'bg-green-50 border-green-100 text-green-800', icon: 'v:tickCircle', color: 'var(--c-green-500)' },
  danger: { box: 'bg-red-50 border border-red-100', title: 'text-red-700', body: 'text-grey-800', strip: 'bg-red-50 border-red-100 text-red-700', icon: 'v:closeC', color: 'var(--c-red-600)' },
} as const;

/** Inline notice: hint box, success / danger strips and the failed-reminders alert (prototype `hintBox`, SA review banners). */
export function Banner({ tone = 'hint', layout = 'card', title, children, action, className, ...rest }: BannerProps) {
  if (tone === 'hint') {
    return (
      <div className={clsx('flex items-start gap-2 rounded-lg bg-secondary-100 text-secondary-1100 px-3 py-2 text-xs leading-snug', className)} data-hint {...rest}>
        <span className="shrink-0 mt-px"><Icon name="v:info" size={16} /></span>
        <span>{children}</span>
      </div>
    );
  }
  const t = TONE[tone];
  if (layout === 'strip') {
    return <div className={clsx('rounded-xl border px-3 py-2.5 text-sm', t.strip, className)} {...rest}>{children}</div>;
  }
  if (layout === 'alert') {
    return (
      <div className={clsx('rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700 flex items-center gap-2', className)} role="alert" {...rest}>
        <Icon name="v:info" size={18} color="var(--c-red-600)" />
        {children}
        {action}
      </div>
    );
  }
  return (
    <div className={clsx('rounded-xl px-4 py-3 flex items-center gap-3', t.box, className)} {...rest}>
      <Icon name={t.icon} size={20} color={t.color} />
      <div className="flex-1 text-sm">
        <div className={clsx('font-medium', t.title)}>{title}</div>
        <div className={t.body}>{children}</div>
      </div>
      {action}
    </div>
  );
}
