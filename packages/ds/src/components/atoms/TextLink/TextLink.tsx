import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface TextLinkProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** `primary` = purple · `danger` = red, grey when disabled (e.g. "Clear Selection" in the filter popover). */
  tone?: 'primary' | 'danger';
  /** `sm` = 14 px ("Open in Applications", "View all") · `xs` = 12 px ("Clear Selection"). */
  size?: 'sm' | 'xs';
  /** Medium weight. The prototype's "View all" is regular weight. */
  medium?: boolean;
  /** Show the `›` chevron after the text ("Open in Applications ›"). */
  chevron?: boolean;
}

/** Text-only action: coloured text that underlines on hover (prototype "Open in Applications ›", "View all", "Clear Selection"). */
export function TextLink({ tone = 'primary', size = 'sm', medium = true, chevron, className, children, ...rest }: TextLinkProps) {
  return (
    <button
      type="button"
      className={clsx(
        size === 'sm' ? 'text-sm' : 'text-xs',
        medium && 'font-medium',
        tone === 'danger' ? 'text-red-600 hover:underline disabled:text-grey-400 disabled:no-underline shrink-0' : 'text-primary-1000 hover:underline',
        chevron && 'inline-flex items-center gap-1',
        className,
      )}
      {...rest}
    >
      {children}
      {chevron && <Icon name="v:chevR" size={14} color="var(--c-primary-1000)" />}
    </button>
  );
}
