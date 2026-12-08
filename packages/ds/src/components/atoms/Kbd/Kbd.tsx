import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

/** `hint` = the bordered key cap in the toolbar search (`/`) · `side` = the translucent ⌘K cap in the dark side menu · `plain` = grey cap in footers. */
export type KbdVariant = 'hint' | 'side' | 'plain';
const CLS: Record<KbdVariant, string> = {
  hint: 'shrink-0 inline-flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-md border border-primary-200 bg-white text-[11px] font-medium text-grey-600',
  side: 'tab-label text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-white/10 text-sidemenu-body',
  plain: 'text-[11px] px-1.5 py-0.5 rounded-md bg-grey-100 text-grey-600',
};

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /** Which prototype key cap. Default `hint`. */
  variant?: KbdVariant;
}

/** Keyboard key cap (`<kbd>`). */
export function Kbd({ variant = 'hint', className, ...rest }: KbdProps) {
  return <kbd className={clsx(CLS[variant], className)} {...rest} />;
}
