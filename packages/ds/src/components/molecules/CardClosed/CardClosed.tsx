import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface CardClosedProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'title'> {
  /** Id of the item (prototype `data-key`). */
  'data-key'?: string;
  /** Accessible name, e.g. "Edit rule Agreement". */
  aria: string;
  name: string;
  /** Shown in grey when there is no name. */
  placeholder: string;
  /** Red * after the name. */
  required?: boolean;
  /** Pills next to the name. */
  tags?: ReactNode;
  /** Grey one-line rows under the name; empty ones are dropped. */
  subs?: Array<string | undefined>;
  /** Type pill on the right. */
  typeLabel?: string;
  typeIcon?: ReactNode;
  /** Tooltip of the type pill (the full text of a shortened label). */
  typeTip?: string;
  /** After the type pill. */
  extra?: ReactNode;
  /** Full-width line under the header. */
  below?: ReactNode;
  /** Bottom margin class. Default `mb-3`. */
  spacing?: string;
  /** Opens the card (click, Enter, Space). From the keyboard the focus goes to its name field. */
  onOpen?: () => void;
}

/** A closed rule / question / document card (prototype `cardClosed`): reading only — name, * when required, tags, the type on the right. */
export function CardClosed({ aria, name, placeholder, required, tags, subs = [], typeLabel, typeIcon, typeTip, extra, below, spacing = 'mb-3', draggable = true, onOpen, className, ...rest }: CardClosedProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={aria}
      data-closed
      className={clsx('wcard qdef p-4 transition', spacing, className)}
      draggable={draggable}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        const k = e.currentTarget.dataset.key;
        onOpen?.();
        if (k) setTimeout(() => document.querySelector<HTMLInputElement>(`[data-key="${k}"] input`)?.focus());
      }}
      {...rest}
    >
      <div className="flex justify-center -mt-1 mb-3 cursor-grab"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className={clsx('text-base truncate', name ? 'font-semibold text-grey-1000' : 'text-grey-500')} data-cardname>
              {name || placeholder}
              {required ? <>{' '}<span className="text-red-600" aria-label="Required">*</span></> : null}
            </span>
            {tags}
          </div>
          {subs.filter(Boolean).map((t, i) => <div key={i} className="text-xs text-grey-600 truncate mt-0.5">{t}</div>)}
        </div>
        {typeLabel ? (
          <span className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-primary-50 text-sm text-grey-800 shrink-0" data-tip={typeTip}>
            <span className="text-primary-1000 inline-flex">{typeIcon}</span>{typeLabel}
          </span>
        ) : null}
        {extra}
      </div>
      {below}
    </div>
  );
}
