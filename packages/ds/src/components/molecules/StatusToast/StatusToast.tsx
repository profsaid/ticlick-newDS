import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { STATUS_TOAST, StatusAnimIcon } from '@/components/molecules/ParticipantStatusTag/shared';
import type { StatusToastKind } from '@/components/molecules/ParticipantStatusTag/shared';

export interface StatusToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Which action: complete (green tick) · exit (red logout) · back (purple turn arrow) · arch / unarch (grey archive box) · del (red trash, danger tile). */
  kind: StatusToastKind;
  /** Main message, e.g. "Marked as complete". */
  message: string;
  /** Second line, e.g. "Aya Alaa · Study in Canada". */
  sub?: string;
  /** Shows the action button when given. */
  onUndo?: () => void;
  /** Action button label. Default "Undo". */
  undoLabel?: string;
  /** Dismiss (x) button and end of the timer. */
  onClose?: () => void;
  /** Timer-bar duration in ms (prototype default 6000). With `onClose` the toast closes on its own after it; hover pauses. */
  ms?: number;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Draw in the normal flow (stories / docs). Default `false` = `position:fixed`, bottom-left. */
  inline?: boolean;
  /** Draw the icon's final frame, no stroke animation (stories / compares). */
  still?: boolean;
}

const INLINE: CSSProperties = { position: 'relative', left: 'auto', top: 0 };

/**
 * The big toast of the Exit feature: `bigToast(msg, undo, {...PST_TOAST[kind]})` — same `.tst-b` card as `BigToast`, with the animated status icon on a toned tile
 * (`tn-g / tn-r / tn-p / tn-n`) and a coloured timer bar. `BigToast` cannot take an icon element, a tone or a bar colour, so this is the same markup built here.
 */
export function StatusToast({
  kind, message, sub, onUndo, undoLabel = 'Undo', onClose, ms = 6000, open = true, inline, still, className, style, ...rest
}: StatusToastProps) {
  const cfg = STATUS_TOAST[kind];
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
  return (
    <div
      className={clsx('tst-b', out && 'out', hold && 'hold', className)}
      role="status"
      aria-live="polite"
      style={inline ? { ...INLINE, ...style } : style}
      onMouseEnter={() => { window.clearTimeout(timer.current); left.current -= Date.now() - start.current; setHold(true); }}
      onMouseLeave={() => { setHold(false); if (onClose) arm(); }}
      {...rest}
    >
      <span className={clsx('tst-i', kind === 'del' && 'dng', `tn-${cfg.tone}`)}><StatusAnimIcon kind={cfg.icon} size={20} still={still} /></span>
      <div className="min-w-0 flex-1">
        <div className="tst-m">{message}</div>
        {sub ? <div className="tst-sub">{sub}</div> : null}
      </div>
      {onUndo ? <button type="button" className="tst-u" onClick={() => { onUndo(); close(); }}>{undoLabel}</button> : null}
      <button type="button" className="tst-x" aria-label="Dismiss" onClick={close}><Icon name="p:x" size={14} /></button>
      <span className="tst-bar" style={{ animationDuration: `${ms}ms`, ...(cfg.bar ? { background: cfg.bar } : null) }} />
    </div>
  );
}
