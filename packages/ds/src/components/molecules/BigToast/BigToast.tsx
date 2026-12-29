import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** `success` = green tick · `danger` = red trash on a red tile (`undoToast` for Trash / deleted / removed) · `archive` = archive box. */
export type BigToastVariant = 'success' | 'danger' | 'archive';

export interface BigToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Main message (bold, 14 px). */
  message: string;
  /** Second line (12 px grey). */
  sub?: string;
  /** Icon tile. Default `success`. */
  variant?: BigToastVariant;
  /** Replaces the tile icon with another registry icon (prototype `o.icon`), e.g. `v:tickCircle`. Ignored for `archive`. */
  icon?: string;
  /** A second button before Undo ("View in <stage>"); the toast gets wider (`has-v`). */
  view?: { label: string; onClick: () => void };
  /** Action button label. Default "Undo". */
  undoLabel?: string;
  /** Shows the action button when given (big toasts always have Undo in the product). */
  onUndo?: () => void;
  /** Dismiss (x) button and end of the timer. */
  onClose?: () => void;
  /** Timer-bar duration in ms (prototype default 6000). With `onClose` the toast closes on its own after it; hover pauses (class `hold`). */
  ms?: number;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Draw in the normal flow (stories / docs). Default `false` = the prototype's `position:fixed`, bottom-left. */
  inline?: boolean;
}

/** `.tst-b{bottom:84px!important}` cannot be overridden inline, so `top: 0` (wins over `bottom` on a relative box) cancels it. */
const INLINE: CSSProperties = { position: 'relative', left: 'auto', top: 0 };

/** Big toast (`.tst-b`): white card, bottom-left, for big actions (archive, trash, bulk, move stage…). Prototype `bigToast()` / `undoToast()`. */
export function BigToast({
  message, sub, variant = 'success', icon, undoLabel = 'Undo', view, onUndo, onClose, ms = 6000, open = true, inline, className, style, ...rest
}: BigToastProps) {
  const danger = variant === 'danger';
  const [out, setOut] = useState(false);
  const [hold, setHold] = useState(false);
  const left = useRef(ms);
  const start = useRef(0);
  const timer = useRef<number>();
  const close = () => {
    window.clearTimeout(timer.current);
    setOut(true);
    window.setTimeout(() => onClose?.(), 200);
  };
  const arm = () => {
    start.current = Date.now();
    timer.current = window.setTimeout(close, left.current);
  };
  useEffect(() => {
    setOut(false);
    left.current = ms;
    if (!open || !onClose) return undefined;
    arm();
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ms, message, !!onClose]);
  if (!open) return null;
  const tileIcon = icon ?? (danger ? 'v:trash' : 'v:tickCircle');
  return (
    <div
      className={clsx('tst-b', view && 'has-v', out && 'out', hold && 'hold', className)}
      role="status"
      aria-live="polite"
      style={inline ? { ...INLINE, ...style } : style}
      onMouseEnter={() => { window.clearTimeout(timer.current); left.current -= Date.now() - start.current; setHold(true); }}
      onMouseLeave={() => { setHold(false); if (onClose) arm(); }}
      {...rest}
    >
      <span className={clsx('tst-i', danger && 'dng')}>
        {variant === 'archive' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.5 7.27V17c0 2.5-1 3.5-3.5 3.5H7c-2.5 0-3.5-1-3.5-3.5V7.27M3 3h18v4.27H3zM9.5 12h5" />
          </svg>
        ) : (
          <Icon name={tileIcon} size={20} color={danger ? 'var(--c-red-600)' : 'var(--c-green-500)'} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="tst-m">{message}</div>
        {sub ? <div className="tst-sub">{sub}</div> : null}
      </div>
      {view ? <button type="button" className="tst-u tst-v" onClick={() => { close(); view.onClick(); }}>{view.label}</button> : null}
      {onUndo ? <button type="button" className="tst-u" onClick={() => { onUndo(); close(); }}>{undoLabel}</button> : null}
      <button type="button" className="tst-x" aria-label="Dismiss" onClick={close}><Icon name="p:x" size={14} /></button>
      <span className="tst-bar" style={{ animationDuration: `${ms}ms` }} />
    </div>
  );
}
