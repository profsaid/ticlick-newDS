import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';

export interface InfoFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Field name. */
  label: string;
  /** Value. Empty shows "—" (not in `row`, where the editable cell draws its own empty mark). */
  value?: ReactNode;
  /** `row` = label left, value right (side profile `pvF`) · `stacked` = 12 px label over a truncated 14 px value (profile header `info`) · `detail` = 14 px label over the value (application section). */
  variant?: 'row' | 'stacked' | 'detail';
}

/** Label with its value in the three layouts the prototype uses. */
export function InfoField({ label, value, variant = 'stacked', className, ...rest }: InfoFieldProps) {
  if (variant === 'row') {
    return (
      <div className={clsx('flex items-center justify-between gap-3 text-sm py-1', className)} {...rest}>
        <span className="text-grey-600 shrink-0">{label}</span>
        <div className="pv-fc">{value}</div>
      </div>
    );
  }
  if (variant === 'detail') {
    return (
      <div className={className} {...rest}>
        <div className="text-sm text-grey-600">{label}</div>
        <div className="text-sm font-medium text-grey-1000">{value || '—'}</div>
      </div>
    );
  }
  return (
    <div className={clsx('min-w-0', className)} {...rest}>
      <div className="text-xs text-grey-600">{label}</div>
      <div className="text-sm font-medium text-grey-1000 truncate">{value || '—'}</div>
    </div>
  );
}

export interface InfoSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Section title. */
  title: string;
  /** Label / value pairs. */
  fields: [label: string, value?: ReactNode][];
  /** Open (controlled). Omit for uncontrolled, starting open. */
  open?: boolean;
  /** Open / closed changed. */
  onOpenChange?: (open: boolean) => void;
  /** Pencil pressed. */
  onEdit?: () => void;
}

/** Collapsible card section of label / value pairs (prototype `appSection`): title, edit pencil, rotating chevron. */
export function InfoSection({ title, fields, open, onOpenChange, onEdit, className, ...rest }: InfoSectionProps) {
  const [inner, setInner] = useState(true);
  const isOpen = open ?? inner;
  return (
    <div className={clsx('card !rounded-xl overflow-hidden mb-3', className)} {...rest}>
      <div className="h-14 px-4 flex items-center justify-between">
        <h2 className="text-base font-medium text-grey-1000">{title}</h2>
        <div className="flex items-center gap-1">
          <IconButton variant="ghost" icon="v:edit" iconSize={18} iconColor="var(--c-grey-800)" aria-label="Edit" onClick={onEdit} />
          <button type="button" className="p-1 rounded hover:bg-primary-100" aria-expanded={isOpen} aria-label="Toggle section" onClick={() => { setInner(!isOpen); onOpenChange?.(!isOpen); }}>
            <span style={{ display: 'inline-flex', transition: 'transform 200ms', transform: `rotate(${isOpen ? 0 : 180}deg)` }}><Icon name="v:chevU" size={18} /></span>
          </button>
        </div>
      </div>
      {isOpen && (
        <div className="px-4 pb-4 flex flex-col gap-3 fade-in">
          {fields.map(([l, v]) => <InfoField key={l} variant="detail" label={l} value={v} />)}
        </div>
      )}
    </div>
  );
}
