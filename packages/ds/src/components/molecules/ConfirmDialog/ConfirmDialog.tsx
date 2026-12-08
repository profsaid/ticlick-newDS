import type { ReactNode } from 'react';
import { Modal } from '@/components/molecules/Modal';

export interface ConfirmDialogProps {
  /** Question, e.g. "Unlock the visa stage?" / `Delete "Interview"?`. */
  title: string;
  /** One or two lines that say what happens. */
  children?: ReactNode;
  /** Confirm button text, e.g. "Unlock Stage", "Delete". */
  confirmLabel: string;
  /** Cancel button text. Default "Cancel". */
  cancelLabel?: string;
  /** Destructive: the confirm button is red (`btn-p !bg-red-600 hover:!bg-red-800`). */
  destructive?: boolean;
  onConfirm?: () => void;
  /** Cancel, close (x), Esc and backdrop. */
  onCancel?: () => void;
  open?: boolean;
  /** See `Modal`: backdrop as a block in the page. */
  inline?: boolean;
  inlineHeight?: number;
  autoFocus?: boolean;
}

/** The prototype's confirm uses of `modal()`: Cancel (white) + one confirm button (primary, or red when destructive). Focus lands on the confirm button. */
export function ConfirmDialog({ title, children, confirmLabel, cancelLabel = 'Cancel', destructive, onConfirm, onCancel, ...rest }: ConfirmDialogProps) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      actions={[
        { label: cancelLabel, onClick: onCancel },
        { label: confirmLabel, variant: destructive ? 'danger' : 'primary', onClick: onConfirm },
      ]}
      {...rest}
    >
      {children}
    </Modal>
  );
}
