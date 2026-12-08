import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

export type CardVariant = 'plain' | 'wcard' | 'titled' | 'dashboard' | 'field';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** `plain` = `.card` (16 px radius, primary-200 border) · `wcard` = `.wcard` (12 px, primary-100 border) · `titled` = `npCard` (title row with optional right action) · `dashboard` = `dcard` (icon + 24 px title) · `field` = `fcard` (`wcard` with a grey caption). */
  variant?: CardVariant;
  /** Title (`titled`, `dashboard`) or caption (`field`). */
  title?: ReactNode;
  /** Icon node before the title (`dashboard`). */
  icon?: ReactNode;
  /** Right side of the title row (`titled`): a button, link or count. */
  right?: ReactNode;
  children?: ReactNode;
}

/** White surface used across the CRM (prototype `.card`, `.wcard`, `npCard`, `dcard`, `fcard`). */
export function Card({ variant = 'plain', title, icon, right, className, children, ...rest }: CardProps) {
  if (variant === 'titled') {
    return (
      <div className={clsx('card !rounded-xl p-4', className)} {...rest}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-medium text-grey-1000">{title}</h3>
          {right}
        </div>
        {children}
      </div>
    );
  }
  if (variant === 'dashboard') {
    return (
      <div className={clsx('card p-6', className)} {...rest}>
        <div className="flex items-center gap-3 mb-3">
          {icon}
          <h2 className="text-2xl font-medium text-grey-1000">{title}</h2>
        </div>
        {children}
      </div>
    );
  }
  if (variant === 'field') {
    return (
      <div className={clsx('wcard p-6 mb-3', className)} {...rest}>
        <div className="text-sm text-grey-600 mb-3">{title}</div>
        {children}
      </div>
    );
  }
  return <div className={clsx(variant === 'wcard' ? 'wcard' : 'card', className)} {...rest}>{children}</div>;
}
