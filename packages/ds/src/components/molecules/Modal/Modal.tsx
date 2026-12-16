import { useEffect, useRef } from 'react';
import { popupOpened } from './popupGate';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import type { ButtonVariant } from '@/components/atoms/Button';
import { IconButton } from '@/components/atoms/IconButton';

/** A footer button. `danger` = the primary button turned red (`btn-p !bg-red-600 hover:!bg-red-800`). Default `white` (the prototype's default `btn-w`). */
export interface ModalAction {
  label: string;
  variant?: ButtonVariant | 'danger';
  onClick?: () => void;
  disabled?: boolean;
}

/** Footer button for the dialog family (Modal, SuccessModal, ConfirmDialog). */
export function ModalButton({ action, className, size = '48' }: { action: ModalAction; className?: string; size?: '40' | '48' }) {
  const danger = action.variant === 'danger';
  return (
    <Button
      variant={danger ? 'primary' : action.variant ?? 'white'}
      size={size}
      className={clsx(danger && '!bg-red-600 hover:!bg-red-800', className)}
      onClick={action.onClick}
      disabled={action.disabled}
    >
      {action.label}
    </Button>
  );
}

/** Style that turns the fixed full-screen `.overlay` into a block inside the page (stories / docs). */
export function inlineOverlay(height: number): CSSProperties {
  return { position: 'relative', inset: 'auto', zIndex: 0, minHeight: height };
}

export interface ModalProps {
  /** Dialog title (`h3`, also the `aria-label`). */
  title: string;
  /** Body content (`text-sm text-grey-800`). */
  children?: ReactNode;
  /** Footer buttons, right-aligned (1 - 3). The last one gets focus when the dialog opens. */
  actions?: ModalAction[];
  /** Wide dialog, 520 px instead of 440. */
  wide?: boolean;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Close (x), Esc, press on the backdrop. */
  onClose?: () => void;
  /** Index of the footer button to focus instead of the last one (prototype `focus`). */
  focusIndex?: number;
  /** Focus a footer button on open. Default `true` (off when `inline`). */
  autoFocus?: boolean;
  /** Draw the backdrop as a block in the page instead of covering the window (stories / docs). */
  inline?: boolean;
  /** Height of the inline backdrop in px. Default 420. */
  inlineHeight?: number;
  className?: string;
}

/** Prototype `modal({title, body, actions, wide})` — `.overlay > .modal`, centred, 440 px (520 wide), 12 px gap actions. */
export function Modal({ title, children, actions = [], wide, open = true, onClose, focusIndex, autoFocus, inline, inlineHeight = 420, className }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  /* any popup closes the open drawers; Cancel reopens them, a save leaves them closed (popupGate) */
  const savedRef = useRef(false);
  useEffect(() => {
    if (!open || inline) return undefined;
    const done = popupOpened();
    return () => done(savedRef.current);
  }, [open, inline]);
  useEffect(() => {
    if (!open || !(autoFocus ?? !inline)) return;
    const b = ref.current?.querySelectorAll<HTMLButtonElement>('button.btn');
    if (b?.length) b[focusIndex ?? b.length - 1].focus();
  }, [open, autoFocus, inline, focusIndex]);
  if (!open) return null;
  const close = () => { savedRef.current = false; onClose?.(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  return (
    <div className="overlay" style={inline ? inlineOverlay(inlineHeight) : undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }} onKeyDown={onKey}>
      <div ref={ref} className={clsx('modal', className)} role="dialog" aria-modal="true" aria-label={title} style={wide ? { width: 520 } : undefined}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="text-xl font-semibold text-grey-1000">{title}</h3>
          <IconButton icon="p:x" iconSize={16} size="32" radius="lg" aria-label="Close" onClick={close} />
        </div>
        <div className="text-sm text-grey-800">{children}</div>
        <div className="flex justify-end gap-3 mt-6">
          {actions.map((a, i) => <ModalButton key={i} action={{ ...a, onClick: () => { savedRef.current = !/^(cancel|close)$/i.test(a.label.trim()); a.onClick?.(); } }} />)}
        </div>
      </div>
    </div>
  );
}
