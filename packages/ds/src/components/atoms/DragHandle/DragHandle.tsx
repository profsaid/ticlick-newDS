import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface DragHandleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** What the handle reorders, for the accessible name: "Reorder {name}: use arrow keys". */
  name: string;
}

/** Six-dot grab handle that reorders a column in the setup lists (prototype `.drag-h`). Cursor is grab, grabbing while pressed. */
export function DragHandle({ name, className, ...rest }: DragHandleProps) {
  return (
    <button
      type="button"
      className={clsx('drag-h w-6 h-8 -ml-1 inline-flex items-center justify-center text-grey-400 cursor-grab', className)}
      aria-label={`Reorder ${name}: use arrow keys`}
      title="Drag to reorder"
      {...rest}
    >
      <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true">
        <circle cx="3" cy="3" r="1.4" /><circle cx="9" cy="3" r="1.4" />
        <circle cx="3" cy="8" r="1.4" /><circle cx="9" cy="8" r="1.4" />
        <circle cx="3" cy="13" r="1.4" /><circle cx="9" cy="13" r="1.4" />
      </svg>
    </button>
  );
}
