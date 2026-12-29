import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';

export interface AddRowProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Icon name on the left (registry key, e.g. `v:ruleF`). */
  icon: string;
  /** Row label. */
  label: ReactNode;
}

/** Full-width "add" row of a builder panel (prototype `addRow`): primary icon, label, "+" at the end. Disabled = grey, "Not available yet". */
export function AddRow({ icon, label, disabled, className, ...rest }: AddRowProps) {
  if (disabled) {
    return (
      <button type="button" disabled aria-disabled="true" title="Not available yet" className="w-full h-12 shrink-0 px-3 rounded-xl border border-primary-100 bg-grey-50 flex items-center gap-2 text-sm font-medium text-grey-500 cursor-not-allowed text-left" {...rest}>
        <span className="opacity-60"><Icon name={icon} size={20} /></span><span className="flex-1">{label}</span><span className="opacity-60"><Icon name="v:plus" size={16} /></span>
      </button>
    );
  }
  return (
    <button type="button" className={`w-full h-12 shrink-0 px-3 rounded-xl border border-primary-200 bg-white flex items-center gap-2 text-sm font-medium text-grey-900 hover:bg-primary-50 hover:border-primary-300 transition text-left${className ? ` ${className}` : ''}`} {...rest}>
      <span className="text-primary-1000"><Icon name={icon} size={20} /></span><span className="flex-1">{label}</span><Icon name="v:plus" size={16} color="var(--c-grey-600)" />
    </button>
  );
}
