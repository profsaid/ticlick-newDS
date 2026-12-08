import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export type NoteRole = 'admin' | 'partner';

export interface NoteRoleBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** `partner` = written by the record's partner company (read only); anything else is an admin note. */
  role?: NoteRole;
}

/** Small badge after the author's name on a note (prototype `noteRole`): Admin (primary) or Partner (secondary, building icon). */
export function NoteRoleBadge({ role = 'admin', className, ...rest }: NoteRoleBadgeProps) {
  const partner = role === 'partner';
  return (
    <span
      className={clsx('inline-flex items-center gap-1 h-5 px-1.5 rounded-md text-[11px] font-medium shrink-0 whitespace-nowrap', partner ? 'bg-secondary-100 text-secondary-1100' : 'bg-primary-100 text-primary-1000', className)}
      data-tip={partner ? 'Written by the partner — read only' : 'Written by an admin'}
      {...rest}
    >
      <Icon name={partner ? 'v:building' : 'vx:profile'} size={11} />
      {partner ? 'Partner' : 'Admin'}
    </span>
  );
}
