import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Message text (one line, truncated). */
  message: string;
  /** Shows the Undo button when given. Use only when the action can be undone (a cell change); none for copy / saved. */
  onUndo?: () => void;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Called after the fade-out when `autoClose` runs out. */
  onClose?: () => void;
  /** Close on its own: 5000 ms with Undo, 2600 ms without (prototype `toast()`), then 180 ms fade. */
  autoClose?: boolean;
  /** Draw in the normal flow (stories / docs). Default `false` = the prototype's `position:fixed`, bottom-centre. */
  inline?: boolean;
}

const INLINE: CSSProperties = { position: 'static', transform: 'none', width: 'fit-content' };

/** Small toast (`.tst-s`): dark pill, bottom-centre, for small actions. Prototype `toast(message, {undo})`. */
export function Toast({ message, onUndo, open = true, onClose, autoClose, inline, className, style, ...rest }: ToastProps) {
  const [out, setOut] = useState(false);
  const timer = useRef<number>();
  /* the caller's callbacks are new on every render: the countdown must not start again with them */
  const done = useRef(onClose);
  done.current = onClose;
  const undoable = !!onUndo;
  useEffect(() => {
    setOut(false);
    if (!open || !autoClose) return undefined;
    timer.current = window.setTimeout(() => {
      setOut(true);
      timer.current = window.setTimeout(() => done.current?.(), 180);
    }, undoable ? 5000 : 2600);
    return () => window.clearTimeout(timer.current);
  }, [open, autoClose, message, undoable]);
  if (!open) return null;
  return (
    <div className={clsx('tst-s', out && 'out', className)} role="status" style={inline ? { ...INLINE, ...style } : style} {...rest}>
      <span className="truncate">{message}</span>
      {onUndo ? <button type="button" onClick={() => { onUndo(); onClose?.(); /* prototype `toast`: Undo is answered with "Undone" — the app listens */ document.dispatchEvent(new CustomEvent('tc:undone')); }}>Undo</button> : null}
    </div>
  );
}
