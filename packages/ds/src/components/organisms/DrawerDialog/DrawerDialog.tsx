import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconButton } from '@/components/atoms/IconButton';
import { ModalButton } from '@/components/molecules/Modal';
import type { ModalAction } from '@/components/molecules/Modal';

/** The second drawer that opens to the left of the main one (e.g. "Choose interviewer"). */
export interface DrawerDialogSub {
  /** Title (also `aria-label`). A different title while it is open plays the swap motion. */
  title: string;
  /** Scrolling body. */
  children?: ReactNode;
  /** Optional footer buttons (flex-1 each). */
  actions?: ModalAction[];
  /** Close (x) of the sub-drawer. */
  onClose?: () => void;
}

export interface DrawerDialogProps {
  /** Main drawer title (`h3`, also `aria-label`). */
  title: string;
  /** Scrolling body (`.mdrawer-b`). */
  children?: ReactNode;
  /** Footer buttons, each `flex-1`, 44 px. The last gets focus when it opens. */
  actions?: ModalAction[];
  /** Optional sub-drawer, drawn to the left of the main one; the main drawer stays visible behind it. */
  sub?: DrawerDialogSub;
  /** Open / close. Closing plays the exit motion (drawer 220 ms, backdrop and sub-drawer with it), then unmounts after 230 ms. */
  open?: boolean;
  /** Close (x), Esc and a press on the backdrop. */
  onClose?: () => void;
  /** Called when the exit motion has finished and the drawer is gone. */
  onClosed?: () => void;
  /** `auto` = prototype motion (slide in 260 ms, out 220 ms, sub-drawer in / swap / out). `none` = no motion (the prototype's `ovl-still` re-render, and what `prefers-reduced-motion` forces). Default `auto`. */
  motion?: 'auto' | 'none';
  /** Show the exit motion frozen half-way on its classes (`drawer-out`, `sub-out`, `ovl-out`, paused at 110 ms of 220) — for docs. */
  closing?: boolean;
  /** Focus the last footer button on open (the sub-drawer's first field / button when `sub` is open). Default `true` (off when `inline`). */
  autoFocus?: boolean;
  /** Draw inside the page instead of covering the window (stories / docs). */
  inline?: boolean;
  /** Height of the inline stage in px. Default 560. */
  inlineHeight?: number;
  /** Extra classes on the main drawer (e.g. `mdrawer-xl`, the wide Assign placements drawer). */
  className?: string;
}

const FROZEN: CSSProperties = { animationDelay: '-110ms', animationPlayState: 'paused' };
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Prototype `modal({title, body, actions, drawer: true, sub})` (6 Dec): full-height 440 px right drawer with fixed header and footer and a scrolling body (`.modal.mdrawer`), optional sub-drawer to its left (`.msub`), slide motion `drawer-in / drawer-out`, `sub-in / sub-swap / sub-out`, `ovl-out`; no motion under reduced motion. */
export function DrawerDialog({ title, children, actions = [], sub, open = true, onClose, onClosed, motion = 'auto', closing: forceClosing, autoFocus, inline, inlineHeight = 560, className }: DrawerDialogProps) {
  const root = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const still = motion === 'none';
  const wasOpen = useRef(open);

  // exit motion: keep the DOM 230 ms with the *-out classes, then unmount
  useEffect(() => {
    if (open) { setMounted(true); setLeaving(false); wasOpen.current = true; return undefined; }
    if (!wasOpen.current) return undefined;
    wasOpen.current = false;
    if (still || reduced()) { setMounted(false); onClosed?.(); return undefined; }
    setLeaving(true);
    const t = window.setTimeout(() => { setMounted(false); setLeaving(false); onClosed?.(); }, 230);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // sub-drawer motion: in on first show, swap when the title changes, out (a fixed ghost) when it goes away
  const prevSub = useRef<{ title: string; at: number; html?: DrawerDialogSub; rect?: DOMRect }>({ title: '', at: 0 });
  const [ghost, setGhost] = useState<{ sub: DrawerDialogSub; rect: DOMRect } | null>(null);
  const oldTitle = prevSub.current.title;
  const subCls = !sub || still ? '' : (!oldTitle || Date.now() - prevSub.current.at < 300) ? 'sub-in' : oldTitle !== sub.title ? 'sub-swap' : '';
  useLayoutEffect(() => {
    const p = prevSub.current;
    if (sub) {
      if (!p.title) p.at = Date.now();
      p.title = sub.title; p.html = sub;
      if (subRef.current) p.rect = subRef.current.getBoundingClientRect();
    } else if (p.title) {
      if (!still && !reduced() && p.html && p.rect && !leaving) {
        const g = { sub: p.html, rect: p.rect };
        setGhost(g);
        window.setTimeout(() => setGhost(null), 240);
      }
      p.title = ''; p.html = undefined; p.rect = undefined;
    }
  });

  useEffect(() => {
    if (!mounted || !(autoFocus ?? !inline)) return;
    const r = root.current;
    if (!r) return;
    if (sub) (r.querySelector<HTMLElement>('.msub input,.msub button:not([aria-label^="Close"])'))?.focus();
    else r.querySelector<HTMLElement>('.mdrawer button.btn:last-child')?.focus();
  }, [mounted, !!sub, autoFocus, inline]);

  if (!mounted) return null;
  const out = leaving || !!forceClosing;
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose?.(); };
  const overlayStyle: CSSProperties | undefined = inline ? { position: 'relative', inset: 'auto', zIndex: 0, height: inlineHeight, overflow: 'hidden' } : undefined;
  const renderSub = (s: DrawerDialogSub, cls: string, style?: CSSProperties, ref?: React.Ref<HTMLElement>) => (
    <aside ref={ref} className={clsx('msub', cls)} style={style} role="dialog" aria-modal="true" aria-label={s.title}>
      <div className="h-16 shrink-0 px-5 flex items-center justify-between border-b border-primary-200 bg-primary-50">
        <span className="text-lg font-semibold text-grey-1000">{s.title}</span>
        <IconButton icon="p:x" iconSize={18} size="36" aria-label={`Close ${s.title}`} onClick={s.onClose} />
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5 text-sm text-grey-800">{s.children}</div>
      {s.actions?.length ? (
        <div className="shrink-0 px-5 py-4 border-t border-primary-200 flex gap-3">
          {s.actions.map((a, i) => <ModalButton key={i} action={a} size="40" className="!h-11 flex-1 justify-center" />)}
        </div>
      ) : null}
    </aside>
  );
  return (
    <div
      ref={root}
      className={clsx('overlay !items-stretch !justify-end !p-0', still && 'ovl-still', out && 'ovl-out')}
      style={forceClosing ? { ...overlayStyle, ...FROZEN } : overlayStyle}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      onKeyDown={onKey}
    >
      {sub ? renderSub(sub, clsx(subCls, out && 'sub-out'), forceClosing ? FROZEN : undefined, subRef) : null}
      {!sub && ghost ? renderSub(ghost.sub, 'sub-out', inline ? undefined : { position: 'fixed', left: ghost.rect.left, top: ghost.rect.top, width: ghost.rect.width, height: ghost.rect.height, margin: 0, pointerEvents: 'none' }) : null}
      <aside className={clsx('modal mdrawer', className, !still && !out && 'drawer-in', out && 'drawer-out')} style={forceClosing ? FROZEN : undefined} role="dialog" aria-modal="true" aria-label={title}>
        <div className="h-16 shrink-0 px-5 flex items-center justify-between border-b border-primary-200 bg-primary-50">
          <h3 className="text-lg font-semibold text-grey-1000">{title}</h3>
          <IconButton icon="p:x" iconSize={18} size="36" aria-label="Close" onClick={onClose} />
        </div>
        <div className="mdrawer-b flex-1 overflow-y-auto px-5 py-5 text-sm text-grey-800">{children}</div>
        <div className="shrink-0 px-5 py-4 border-t border-primary-200 flex gap-3">
          {actions.map((a, i) => <ModalButton key={i} action={a} size="40" className="!h-11 flex-1 justify-center" />)}
        </div>
      </aside>
    </div>
  );
}
