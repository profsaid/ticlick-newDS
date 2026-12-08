import type { ReactNode } from 'react';

export interface NotifyToggleProps {
  /** Checked: the square is filled with a tick (`ff-ck on`). */
  checked: boolean;
  /** Pressed. */
  onToggle?: () => void;
  /** Label text, e.g. "Notify Aya now". */
  children: ReactNode;
}

/** The prototype's "Notify … " toggle (`self-start inline-flex … data-unotify`, `aria-pressed`, `.ff-ck` square) used by the upload and the document-request dialogs. */
export function NotifyToggle({ checked, onToggle, children }: NotifyToggleProps) {
  return (
    <button type="button" className="self-start inline-flex items-center gap-2 text-sm text-grey-900" aria-pressed={checked} onClick={onToggle}>
      <span className={`ff-ck ${checked ? 'on' : ''}`} aria-hidden="true">{checked ? '✓' : ''}</span>
      {children}
    </button>
  );
}
