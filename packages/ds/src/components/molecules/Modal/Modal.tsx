import { useEffect, useRef, useState, createContext, useContext } from 'react';
import { popupOpened } from './popupGate';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import type { ButtonVariant } from '@/components/atoms/Button';
import { IconButton } from '@/components/atoms/IconButton';
import { Spinner } from '@/components/atoms/Spinner';

/** A footer button. `danger` = the primary button turned red (`btn-p !bg-red-600 hover:!bg-red-800`). Default `white` (the prototype's default `btn-w`). */
export interface ModalAction {
  label: string;
  /** Drawn instead of the label (a label with an icon inside: "Confirm and move to › Visa"). */
  content?: ReactNode;
  variant?: ButtonVariant | 'danger';
  onClick?: () => void;
  disabled?: boolean;
  /** Extra classes on the button. */
  className?: string;
  /** Shows a spinner and this text instead of the label while the action is saving (`Saving…`); the button is locked. */
  busy?: string;
  /** Counts as a save for `popupGate` (the side profile / drawers it hid stay closed). Default: every button but Cancel / Close. */
  saves?: boolean;
}

/** Footer button for the dialog family (Modal, SuccessModal, ConfirmDialog). */
export function ModalButton({ action, className, size = '48' }: { action: ModalAction; className?: string; size?: '40' | '48' }) {
  const danger = action.variant === 'danger';
  return (
    <Button
      variant={danger ? 'primary' : action.variant ?? 'white'}
      size={size}
      className={clsx(danger && '!bg-red-600 hover:!bg-red-800', className, action.className)}
      onClick={action.onClick}
      disabled={action.disabled || !!action.busy}
    >
      {action.busy ? <><Spinner />{action.busy}</> : action.content ?? action.label}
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
  /** Own width in px (never wider than the window). */
  width?: number;
  /** The footer button(s) fill the footer. */
  block?: boolean;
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
/** A popup shown only to preview it: the note is drawn on top, and every button but Cancel / Back / Close calls `onAct` in place of its own action. */
export const ModalPreviewContext = createContext<{ note: ReactNode; onAct: (label: string) => void; noteFirst?: boolean } | null>(null);

export function Modal({ title, children, actions = [], wide, width, block, open = true, onClose, focusIndex, autoFocus, inline, inlineHeight = 420, className }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const preview = useContext(ModalPreviewContext);
  /* any popup closes the open drawers; Cancel reopens them, a save leaves them closed (popupGate) */
  const savedRef = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const b = bodyRef.current;
    if (!open || !b) return undefined;
    const fit = () => setScrolls(b.scrollHeight > b.clientHeight + 2);
    fit();
    const mo = new MutationObserver(() => requestAnimationFrame(fit));
    mo.observe(b, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', fit);
    return () => { mo.disconnect(); removeEventListener('resize', fit); };
  }, [open]);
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
  /* 20 Dec: checkboxes in destructive popups (red main button: exit / reject / withdraw / decline) are red (`.modal.mdestr .ck`) */
  const main = actions.find((a) => a.variant === 'primary' || a.variant === 'danger') ?? actions[actions.length - 1];
  const destructive = main?.variant === 'danger' && /exit|reject|withdraw|declin/i.test(main.label);
  const close = () => { savedRef.current = false; onClose?.(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  return (
    <div className="overlay" style={inline ? inlineOverlay(inlineHeight) : undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }} onKeyDown={onKey}>
      <div ref={ref} className={clsx('modal flex flex-col', destructive && 'mdestr', className)} role="dialog" aria-modal="true" aria-label={title} style={{ maxHeight: 'calc(100vh - 48px)', ...(wide ? { width: 520 } : null), ...(width ? { width, maxWidth: 'calc(100vw - 32px)' } : null) }}>
        <div className="shrink-0 flex items-start justify-between gap-3 mb-3">
          <h3 className="text-xl font-semibold text-grey-1000">{title}</h3>
          <IconButton icon="p:x" iconSize={16} size="32" radius="lg" aria-label="Close" onClick={close} />
        </div>
        {/* 16 Dec (prototype `mFit`): header and buttons stay, the middle scrolls; a line above the buttons only when it scrolls */}
        <div ref={bodyRef} className="mbody text-sm text-grey-800 min-h-0 flex-1 overflow-y-auto" style={{ margin: '0 -24px', padding: '2px 24px', paddingBottom: scrolls ? 16 : 2 }}>{preview?.note ? <div className="mb-4">{preview.note}</div> : null}{children}</div>
        <div className={clsx('mfoot shrink-0 flex gap-3', !block && 'justify-end', scrolls ? 'border-t border-primary-100 pt-4' : 'mt-6')}>
          {actions.map((a, i) => <ModalButton key={i} className={block ? 'w-full justify-center' : undefined} action={{ ...a, saves: undefined, onClick: () => { if (preview && !/^(cancel|back|close)$/i.test(a.label.trim())) { preview.onAct(a.label); return; } savedRef.current = a.saves ?? !/^(cancel|close)$/i.test(a.label.trim()); a.onClick?.(); } }} />)}
        </div>
      </div>
    </div>
  );
}
