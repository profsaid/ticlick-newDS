import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { usePopupGate } from '@/components/molecules/Modal/popupGate';
import { IconButton } from '@/components/atoms/IconButton';

/** `dim` = standard `.overlay` backdrop (45 % ink) · `light` = `.overlay.fdrawer` (6 % ink, Filter drawer) · `none` = no backdrop, the page stays usable (`.pv-drawer` preview panel). */
export type DrawerOverlay = 'dim' | 'light' | 'none';

const W: Record<number, string> = { 420: 'w-[420px]', 440: 'w-[440px]', 480: 'w-[480px]' };

export interface DrawerProps {
  /** Header text (`text-lg font-semibold`, also the `aria-label`). Ignored for the heading when `header` is given. */
  title: string;
  /** Scrolling body. */
  children?: ReactNode;
  /** Fixed footer (`px-5 py-4 border-t`, buttons side by side with `flex-1`). Omit for no footer. */
  footer?: ReactNode;
  /** Replaces the whole header block (the prototype's `pv-drawer` and Filter drawer have their own). Default: 64 px tinted bar with the title and a close button. */
  header?: ReactNode;
  /** Backdrop. Default `dim`. */
  overlay?: DrawerOverlay;
  /** Width in px: 420 (Add column / Table settings), 440 (Filter), 480 (Edit view, All Programs, preview). Default 440. */
  width?: number;
  /** Body padding classes. Default `px-5 py-5`; the preview panel uses `p-4`. */
  bodyClassName?: string;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Close (x), Esc and, with a backdrop, a press on it. */
  onClose?: () => void;
  /** Draw inside the page instead of fixed to the window (stories / docs). */
  inline?: boolean;
  /** Height of the inline stage in px. Default 560. */
  inlineHeight?: number;
}

/** Right-hand drawer shell (prototype `.col-drawer` inside `.overlay` / `.overlay.fdrawer`, or the backdrop-less `.pv-drawer`): fixed header, scrolling body, fixed footer; slides in with `pvIn`. Content is up to the caller. */
export function Drawer({ title, children, footer, header, overlay = 'dim', width = 440, bodyClassName = 'px-5 py-5', open = true, onClose, inline, inlineHeight = 560 }: DrawerProps) {
  /* 15 Dec: a popup closes the drawer (it slides out, what was typed is kept); Cancel brings it back, a save leaves it closed */
  const hid = usePopupGate(onClose, open && !inline);
  if (!open) return null;
  const head = header ?? (
    <div className="h-16 shrink-0 px-5 flex items-center justify-between border-b border-primary-200 bg-primary-50">
      <span className="text-lg font-semibold text-grey-1000">{title}</span>
      <IconButton icon="p:x" iconSize={18} size="36" aria-label="Close" data-tip="Close (Esc)" onClick={onClose} />
    </div>
  );
  const body = (
    <>
      {head}
      <div className={clsx('flex-1 overflow-y-auto', bodyClassName)}>{children}</div>
      {footer ? <div className="shrink-0 px-5 py-4 border-t border-primary-200 flex gap-3">{footer}</div> : null}
    </>
  );
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose?.(); };
  if (overlay === 'none') {
    const css: CSSProperties = { width, ...(inline ? { position: 'absolute', height: '100%' } : null) };
    const aside = <aside className={clsx('pv-drawer', hid && 'pv-out')} role="dialog" aria-label={title} style={hid ? { ...css, pointerEvents: 'none' } : css} onKeyDown={onKey}>{body}</aside>;
    return inline ? <div className="relative" style={{ height: inlineHeight, background: 'var(--c-app-bg)', overflow: 'hidden' }}>{aside}</div> : aside;
  }
  return (
    <div
      className={clsx('overlay !items-stretch !justify-end !p-0', overlay === 'light' && 'fdrawer')}
      style={inline ? { position: 'relative', inset: 'auto', zIndex: 0, height: inlineHeight, overflow: 'hidden' } : hid ? { visibility: 'hidden', transition: 'visibility 0s 220ms' } : undefined}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      onKeyDown={onKey}
    >
      <aside className={clsx(W[width], 'max-w-full h-full bg-white flex flex-col shadow-2xl col-drawer', hid && 'mdrawer drawer-out')} style={W[width] ? undefined : { width }} role="dialog" aria-modal="true" aria-label={title}>
        {body}
      </aside>
    </div>
  );
}
